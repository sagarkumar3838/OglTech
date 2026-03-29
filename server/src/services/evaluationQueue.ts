import { Queue, Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redisConfig';
import { aiEvaluationService } from './aiEvaluationService';
import { supabase } from '../config/supabase';

// 1. Definition of the Queue
export const evaluationQueue = new Queue('evaluation-queue', {
  connection: redisConnection
});

// 2. Definition of the Worker
export const evaluationWorker = new Worker('evaluation-queue', async (job: Job) => {
  const { sessionId, problemId, userId, code, language, type } = job.data;
  
  console.log(`🚀 Processing ${type} job ${job.id} for session ${sessionId}...`);

  try {
    if (type === 'coding') {
      // Perform AI code evaluation
      // In a real sandbox, you would execute the code here
      const result = await aiEvaluationService.calculateAndStoreResults(sessionId, userId, 'coding');
      return result;
    } else if (type === 'scenario') {
      // Perform AI scenario evaluation
      const result = await aiEvaluationService.calculateAndStoreResults(sessionId, userId, 'scenario');
      return result;
    }
  } catch (error) {
    console.error(`❌ Evaluation job ${job.id} failed:`, error);
    throw error;
  }
}, {
  connection: redisConnection,
  concurrency: 5 // Process 5 jobs at a time per worker instance
});

// 3. Event Listeners for job monitoring
evaluationWorker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed successfully`);
});

evaluationWorker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed: ${err.message}`);
});

export default evaluationQueue;
