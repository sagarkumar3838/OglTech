import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
const openaiKey = process.env.OPENAI_API_KEY || '';
const geminiKey = process.env.GEMINI_API_KEY || '';
const aiProvider = process.env.AI_PROVIDER || 'gemini'; // Default to Gemini (free)

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials!');
  process.exit(1);
}

// Check for at least one AI provider
if (!openaiKey && !geminiKey) {
  console.error('❌ Missing AI API key!');
  console.error('   Add one of these to your .env file:');
  console.error('   - GEMINI_API_KEY (FREE - Recommended)');
  console.error('   - OPENAI_API_KEY');
  console.error('\n   Get Gemini key: https://makersuite.google.com/app/apikey');
  console.error('   Get OpenAI key: https://platform.openai.com/api-keys');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const openai = openaiKey ? new OpenAI({ apiKey: openaiKey }) : null;

interface QuestionRequest {
  skill: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  count: number;
  topics?: string[];
}

const SYSTEM_PROMPT = `You are an expert technical interviewer and educator. Generate high-quality multiple-choice questions for skill assessments.

REQUIREMENTS:
- Questions must be technically accurate and relevant
- Options should be plausible but clearly distinguishable
- Explanations should be educational and concise
- Include MDN links for web technologies
- Generate YouTube search queries for video resources

OUTPUT FORMAT (JSON array):
[
  {
    "question_text": "Clear, specific question",
    "option_a": "First option",
    "option_b": "Second option",
    "option_c": "Third option",
    "option_d": "Fourth option",
    "correct_answer": "A",
    "explanation": "Why this is correct and others are wrong",
    "topic": "Specific topic/concept",
    "mdn_link": "https://developer.mozilla.org/... (if applicable)",
    "youtube_english": "search query for English videos",
    "youtube_hindi": "search query for Hindi videos",
    "youtube_kannada": "search query for Kannada videos",
    "youtube_tamil": "search query for Tamil videos",
    "youtube_telugu": "search query for Telugu videos"
  }
]`;

async function generateQuestionsWithGemini(request: QuestionRequest): Promise<any[]> {
  const { skill, level, count, topics } = request;
  
  const topicContext = topics && topics.length > 0 
    ? `Focus on these topics: ${topics.join(', ')}`
    : '';
  
  const prompt = `${SYSTEM_PROMPT}

Generate ${count} ${level}-level multiple-choice questions for ${skill}.
${topicContext}

Level guidelines:
- Beginner: Basic syntax, fundamental concepts, simple usage
- Intermediate: Practical applications, common patterns, best practices
- Advanced: Complex scenarios, performance, architecture, edge cases

Return ONLY a valid JSON array with this exact structure:
{
  "questions": [
    {
      "question_text": "...",
      "option_a": "...",
      "option_b": "...",
      "option_c": "...",
      "option_d": "...",
      "correct_answer": "A",
      "explanation": "...",
      "topic": "...",
      "mdn_link": "...",
      "youtube_english": "...",
      "youtube_hindi": "...",
      "youtube_kannada": "...",
      "youtube_tamil": "...",
      "youtube_telugu": "..."
    }
  ]
}`;

  console.log(`\n🤖 Generating ${count} ${level} questions for ${skill} using Gemini...`);
  
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 8192,
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!content) {
      throw new Error('No content received from Gemini');
    }

    // Extract JSON from markdown code blocks if present
    let jsonText = content;
    const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    } else {
      // Try to find JSON object
      const objMatch = content.match(/\{[\s\S]*\}/);
      if (objMatch) {
        jsonText = objMatch[0];
      }
    }

    const parsed = JSON.parse(jsonText);
    const questions = Array.isArray(parsed) ? parsed : parsed.questions || [];
    
    console.log(`✅ Generated ${questions.length} questions`);
    return questions;
  } catch (error: any) {
    console.error('❌ Error generating questions with Gemini:', error.message);
    throw error;
  }
}

async function generateQuestionsWithOpenAI(request: QuestionRequest): Promise<any[]> {
  const { skill, level, count, topics } = request;
  
  const topicContext = topics && topics.length > 0 
    ? `Focus on these topics: ${topics.join(', ')}`
    : '';
  
  const userPrompt = `Generate ${count} ${level}-level multiple-choice questions for ${skill}.
${topicContext}

Level guidelines:
- Beginner: Basic syntax, fundamental concepts, simple usage
- Intermediate: Practical applications, common patterns, best practices
- Advanced: Complex scenarios, performance, architecture, edge cases

Return ONLY a valid JSON object with a "questions" array.`;

  console.log(`\n🤖 Generating ${count} ${level} questions for ${skill} using OpenAI...`);
  
  try {
    if (!openai) {
      throw new Error('OpenAI client not initialized');
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Updated model name (cheaper and faster)
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }

    const parsed = JSON.parse(content);
    const questions = Array.isArray(parsed) ? parsed : parsed.questions || [];
    
    console.log(`✅ Generated ${questions.length} questions`);
    return questions;
  } catch (error: any) {
    console.error('❌ Error generating questions with OpenAI:', error.message);
    throw error;
  }
}

async function generateQuestions(request: QuestionRequest): Promise<any[]> {
  // Try Gemini first (free), fallback to OpenAI
  if (geminiKey && (aiProvider === 'gemini' || !openaiKey)) {
    try {
      return await generateQuestionsWithGemini(request);
    } catch (error: any) {
      console.error('⚠️  Gemini failed, trying OpenAI...');
      if (openaiKey) {
        return await generateQuestionsWithOpenAI(request);
      }
      throw error;
    }
  } else if (openaiKey) {
    return await generateQuestionsWithOpenAI(request);
  } else {
    throw new Error('No AI provider available');
  }
}

async function saveToCSV(questions: any[], skill: string, level: string): Promise<string> {
  const questionsDir = path.join(__dirname, '..', 'questions');
  if (!fs.existsSync(questionsDir)) {
    fs.mkdirSync(questionsDir, { recursive: true });
  }

  const filename = `${skill.toLowerCase()}-${level.toLowerCase()}.csv`;
  const filepath = path.join(questionsDir, filename);

  // CSV header
  const header = 'skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,topic,mdn_link,youtube_english,youtube_hindi,youtube_kannada,youtube_tamil,youtube_telugu\n';
  
  // Convert questions to CSV rows
  const rows = questions.map(q => {
    const fields = [
      skill,
      level,
      q.question_text || '',
      q.option_a || '',
      q.option_b || '',
      q.option_c || '',
      q.option_d || '',
      q.correct_answer || 'A',
      q.explanation || '',
      q.topic || '',
      q.mdn_link || '',
      q.youtube_english || `${skill} ${q.topic || 'tutorial'}`,
      q.youtube_hindi || `${skill} ${q.topic || 'tutorial'} hindi`,
      q.youtube_kannada || `${skill} ${q.topic || 'tutorial'} kannada`,
      q.youtube_tamil || `${skill} ${q.topic || 'tutorial'} tamil`,
      q.youtube_telugu || `${skill} ${q.topic || 'tutorial'} telugu`
    ];

    // Escape and quote fields
    return fields.map(field => {
      const str = String(field).replace(/"/g, '""');
      return `"${str}"`;
    }).join(',');
  }).join('\n');

  // Check if file exists
  const fileExists = fs.existsSync(filepath);
  
  if (fileExists) {
    // Append to existing file
    fs.appendFileSync(filepath, rows + '\n');
    console.log(`📝 Appended to ${filename}`);
  } else {
    // Create new file
    fs.writeFileSync(filepath, header + rows + '\n');
    console.log(`📝 Created ${filename}`);
  }

  return filepath;
}

async function uploadToDatabase(questions: any[], skill: string, level: string): Promise<void> {
  console.log(`\n⬆️  Uploading to database...`);
  
  const records = questions.map(q => ({
    skill: skill.toLowerCase(),
    level: level.toLowerCase(),
    question_text: q.question_text,
    option_a: q.option_a,
    option_b: q.option_b,
    option_c: q.option_c,
    option_d: q.option_d,
    correct_answer: q.correct_answer,
    explanation: q.explanation,
    topic: q.topic,
    mdn_link: q.mdn_link || null,
    youtube_english: q.youtube_english || null,
    youtube_hindi: q.youtube_hindi || null,
    youtube_kannada: q.youtube_kannada || null,
    youtube_tamil: q.youtube_tamil || null,
    youtube_telugu: q.youtube_telugu || null
  }));

  const { data, error } = await supabase
    .from('practice_questions')
    .insert(records)
    .select();

  if (error) {
    console.error('❌ Database error:', error.message);
    throw error;
  }

  console.log(`✅ Uploaded ${data?.length || 0} questions to database`);
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 3) {
    console.log(`
🤖 AI Question Generator

Usage: npm run generate:questions <skill> <level> <count> [topics...]

Examples:
  npm run generate:questions javascript intermediate 20
  npm run generate:questions react advanced 15 hooks context performance
  npm run generate:questions python beginner 30 variables loops functions

Levels: beginner, intermediate, advanced
    `);
    process.exit(1);
  }

  const skill = args[0];
  const level = args[1] as 'beginner' | 'intermediate' | 'advanced';
  const count = parseInt(args[2]);
  const topics = args.slice(3);

  if (!['beginner', 'intermediate', 'advanced'].includes(level)) {
    console.error('❌ Invalid level. Use: beginner, intermediate, or advanced');
    process.exit(1);
  }

  if (isNaN(count) || count < 1 || count > 100) {
    console.error('❌ Count must be between 1 and 100');
    process.exit(1);
  }

  console.log('='.repeat(70));
  console.log('🤖 AI QUESTION GENERATOR');
  console.log('='.repeat(70));
  console.log(`Skill: ${skill}`);
  console.log(`Level: ${level}`);
  console.log(`Count: ${count}`);
  if (topics.length > 0) {
    console.log(`Topics: ${topics.join(', ')}`);
  }
  console.log('='.repeat(70));

  try {
    // Generate questions
    const questions = await generateQuestions({ skill, level, count, topics });

    if (questions.length === 0) {
      console.error('❌ No questions generated');
      process.exit(1);
    }

    // Save to CSV
    const filepath = await saveToCSV(questions, skill, level);

    // Upload to database
    await uploadToDatabase(questions, skill, level);

    console.log('\n' + '='.repeat(70));
    console.log('✨ SUCCESS!');
    console.log('='.repeat(70));
    console.log(`📁 CSV: ${filepath}`);
    console.log(`💾 Database: ${questions.length} questions added`);
    console.log('='.repeat(70));

  } catch (error: any) {
    console.error('\n❌ FAILED:', error.message);
    process.exit(1);
  }
}

main().catch(console.error);
