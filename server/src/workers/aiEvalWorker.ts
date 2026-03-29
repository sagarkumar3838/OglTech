import { Worker } from 'bullmq';
import * as Sentry from '@sentry/node';
import redis from '../lib/redis';
import { supabaseAdmin } from '../lib/supabase';
import { publishEvent, TOPICS } from '../lib/kafka';

export interface AiEvalJobData {
  type: 'coding' | 'scenario';
  assessmentId: string;
  responseId: string;
  userId: string;
  // coding
  submittedCode?: string;
  language?: string;
  questionText?: string;
  testCases?: Array<{ input: string; expected: string }>;
  // scenario
  answerText?: string;
  scenarioContext?: string;
}

async function evaluateWithAI(data: AiEvalJobData): Promise<{ score: number; feedback: string }> {
  // Lazy import to avoid loading AI SDK at startup
  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  let prompt: string;

  if (data.type === 'coding') {
    prompt = `You are a senior software engineer evaluating a coding submission.
Question: ${data.questionText}
Language: ${data.language}
Submitted Code:
\`\`\`${data.language}
${data.submittedCode}
\`\`\`
Test Cases: ${JSON.stringify(data.testCases)}

Score the submission from 0-100 and provide brief feedback.
Respond ONLY with valid JSON: {"score": <number>, "feedback": "<string>"}`;
  } else {
    prompt = `You are evaluating a scenario-based answer.
Scenario: ${data.scenarioContext}
Answer: ${data.answerText}

Score from 0-100 based on clarity, correctness, and depth.
Respond ONLY with valid JSON: {"score": <number>, "feedback": "<string>"}`;
  }

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('AI returned invalid JSON');
  return JSON.parse(jsonMatch[0]);
}

export const aiEvalWorker = new Worker<AiEvalJobData>(
  'ai-eval',
  async (job) => {
    const data = job.data;

    const { score, feedback } = await evaluateWithAI(data);

    const db = supabaseAdmin as any;

    if (data.type === 'coding') {
      await db
        .from('coding_responses')
        .update({ ai_score: score, ai_feedback: feedback })
        .eq('id', data.responseId);
    } else {
      await db
        .from('scenario_responses')
        .update({ ai_score: score, ai_feedback: feedback })
        .eq('id', data.responseId);
    }

    // Publish event so dashboard cache gets invalidated
    await publishEvent(TOPICS.CRI_SCORE_UPDATED, {
      userId: data.userId,
      assessmentId: data.assessmentId,
      responseId: data.responseId,
      type: data.type,
      score,
    });
  },
  {
    connection: redis,
    concurrency: 3,
    limiter: { max: 10, duration: 60_000 }, // 10 jobs/min — Gemini free tier safe
  }
);

aiEvalWorker.on('failed', (job, err) => {
  console.error(`[aiEvalWorker] job ${job?.id} failed:`, err.message);
  Sentry.captureException(err, { extra: { jobId: job?.id, jobData: job?.data } });
});

aiEvalWorker.on('completed', (job) => {
  console.log(`[aiEvalWorker] job ${job.id} completed`);
});
