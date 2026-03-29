import { supabase } from '../config/supabase';
import { Database, Json } from '../types/supabase';
import { randomBytes } from 'crypto';
import { AIProviderManager } from './aiProviders/AIProviderManager';
import questionBank from '../data/question-bank.json';

interface Question {
  question_id?: string;
  type: string;
  question: string;
  options?: string[];
  correct_answer: any;
  explanation?: string;
  code_snippet?: string;
  test_cases?: any[];
}

export class HybridQuestionService {
  private aiManager: AIProviderManager;

  constructor() {
    this.aiManager = new AIProviderManager();
  }

  /**
   * Generate questions using hybrid approach:
   * 1. Try AI generation first
   * 2. If AI fails, fetch from Supabase database
   * 3. If database is empty, use local JSON fallback
   * 
   * IMPORTANT: Questions are UNIQUE per user - never repeats previously seen questions
   */
  async generateQuestions(
    skill: string,
    level: string,
    count: number = 10,
    useAI: boolean = true,
    userId?: string,
    excludeQuestionIds: string[] = []
  ): Promise<Question[]> {
    console.log(`\n🔍 Generating ${count} UNIQUE questions for ${skill} - ${level}`);
    console.log(`Strategy: ${useAI ? 'AI-first with fallback' : 'Database only'}`);
    
    // Auto-fetch seen questions for this user if userId provided
    let allExclusions = [...excludeQuestionIds];
    if (userId) {
      const seenIds = await this.getSeenQuestionIds(userId);
      allExclusions = [...new Set([...allExclusions, ...seenIds])];
      console.log(`Excluding ${allExclusions.length} specifically for user ${userId}`);
    }

    // Strategy 1: Try AI generation if enabled
    if (useAI) {
      try {
        const aiQuestions = await this.generateWithAI(skill, level, count);
        if (aiQuestions && aiQuestions.length > 0) {
          console.log(`✅ Generated ${aiQuestions.length} questions using AI`);
          // Store AI-generated questions in database for future use
          const storedIds = await this.storeQuestionsInDatabase(skill, level, aiQuestions);
          
          const finalQuestions = aiQuestions.map((q, idx) => ({
            ...q,
            question_id: storedIds[idx]
          }));

          // Mark as seen if userId provided
          if (userId) {
            await this.markQuestionsAsSeen(userId, finalQuestions.map(q => q.question_id).filter(id => !!id), 'mcq');
          }

          return finalQuestions;
        }
      } catch (error: any) {
        console.log(`⚠️ AI generation failed: ${error.message}`);
        console.log(`Box Falling back to database/JSON questions...`);
      }
    }

    // Strategy 2: Fetch from Supabase database (excluding previously seen)
    try {
      const dbQuestions = await this.fetchFromDatabase(skill, level, count, allExclusions);
      if (dbQuestions && dbQuestions.length > 0) {
        console.log(`✅ Retrieved ${dbQuestions.length} UNIQUE questions from database`);
        
        // Mark as seen if userId provided
        if (userId) {
          await this.markQuestionsAsSeen(userId, dbQuestions.map(q => q.question_id as string), 'mcq');
        }
        
        return dbQuestions;
      }
    } catch (error: any) {
      console.log(`⚠️ Database fetch failed: ${error.message}`);
    }

    // Strategy 3: Use local JSON fallback (excluding previously seen)
    console.log(`📄 Using local JSON question bank...`);
    const jsonQuestions = this.getFromJSON(skill, level, count, allExclusions);
    console.log(`✅ Retrieved ${jsonQuestions.length} questions from JSON`);
    
    // Mark as seen if userId provided
    if (userId) {
      await this.markQuestionsAsSeen(userId, jsonQuestions.map(q => q.question_id as string), 'mcq');
    }
    
    return jsonQuestions;
  }

  /**
   * Generate questions using AI
   */
  private async generateWithAI(
    skill: string,
    level: string,
    count: number
  ): Promise<Question[]> {
    const evaluation = await this.aiManager.generateQuestions(skill, level, count);
    
    // Extract questions from the evaluation response
    if (evaluation && evaluation.questions) {
      return evaluation.questions as any;
    }

    return [];
  }

  /**
   * Fetch questions from Supabase database (excluding previously seen)
   */
  private async fetchFromDatabase(
    skill: string,
    level: string,
    count: number,
    excludeQuestionIds: string[] = []
  ): Promise<Question[]> {
    let query = supabase
      .from('ai_eval_mcq_questions')
      .select('*')
      .eq('category', skill)
      .eq('difficulty', level.toLowerCase() as any);

    // Exclude previously seen questions
    if (excludeQuestionIds.length > 0) {
      query = query.not('question_id', 'in', `(${excludeQuestionIds.join(',')})`);
    }

    // Randomize order to get different questions each time
    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(count * 2); // Fetch more to ensure we have enough after filtering

    if (error) throw error;

    // Shuffle and take only the requested count
    const shuffled = data.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, count);

    return selected.map((q: any) => ({
      question_id: q.id,
      type: 'mcq',
      question: q.question_text,
      options: [q.option_a, q.option_b, q.option_c, q.option_d],
      correct_answer: q.correct_answer,
      explanation: q.explanation,
      code_snippet: (q.metadata as any)?.code_snippet,
      test_cases: (q.metadata as any)?.test_cases
    }));
  }

  /**
   * Get questions from local JSON file (excluding previously seen)
   */
  private getFromJSON(
    skill: string,
    level: string,
    count: number,
    excludeQuestionIds: string[] = []
  ): Question[] {
    const skillQuestions = (questionBank as any)[skill];
    
    if (!skillQuestions || !skillQuestions[level]) {
      console.log(`⚠️ No questions found in JSON for ${skill} - ${level}`);
      return [];
    }

    let questions = skillQuestions[level];
    
    // Filter out previously seen questions (if they have IDs)
    if (excludeQuestionIds.length > 0) {
      questions = questions.filter((q: any) => 
        !excludeQuestionIds.includes(q.question_id)
      );
    }

    // Shuffle to randomize
    questions = questions.sort(() => Math.random() - 0.5);
    
    // Return up to 'count' questions, or all if less than count
    const selected = questions.slice(0, Math.min(count, questions.length));
    
    // Add generated IDs if not present
    return selected.map((q: any, idx: number) => ({
      ...q,
      question_id: q.question_id || `json-${skill}-${level}-${idx}-${Date.now()}`
    }));
  }

  /**
   * Store AI-generated questions in database for future use
   * Returns array of question IDs
   */
  private async storeQuestionsInDatabase(
    skill: string,
    level: string,
    questions: Question[]
  ): Promise<string[]> {
    try {
      const questionIds: string[] = [];
      const questionsToInsert = questions.map((q) => {
        return {
          question_text: q.question,
          option_a: q.options?.[0] || '',
          option_b: q.options?.[1] || '',
          option_c: q.options?.[2] || '',
          option_d: q.options?.[3] || '',
          correct_answer: q.correct_answer as any,
          difficulty: level.toLowerCase() as any,
          category: skill,
          explanation: q.explanation || '',
          metadata: { 
            code_snippet: q.code_snippet || null,
            test_cases: q.test_cases || []
          } as Json
        };
      });

      const { error } = await (supabase as any)
        .from('ai_eval_mcq_questions')
        .insert(questionsToInsert);

      if (error) {
        console.log(`⚠️ Could not store questions in database: ${error.message}`);
        return questionIds;
      } else {
        console.log(`💾 Stored ${questions.length} questions in database`);
        return questionIds;
      }
    } catch (error: any) {
      console.log(`⚠️ Error storing questions: ${error.message}`);
      return [];
    }
  }

  /**
   * Build AI prompt for question generation
   */
  private buildPrompt(skill: string, level: string, count: number): string {
    return `Generate ${count} technical evaluation questions for ${skill} at ${level} level.

Level Guidelines:
- BASIC: Understanding concepts, reading code, identifying syntax
- INTERMEDIATE: Modifying code, debugging, applying concepts  
- ADVANCED: Creating solutions from scratch, architecture, best practices

Return a JSON array with this exact structure:
[
  {
    "type": "mcq",
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": "Option A",
    "explanation": "Why this is correct"
  }
]

Requirements:
- Mix of question types: mcq (multiple choice)
- Practical, real-world scenarios
- Clear, unambiguous questions
- Detailed explanations
- Return ONLY valid JSON array, no markdown`;
  }

  /**
   * Get IDs of questions already seen by user
   */
  private async getSeenQuestionIds(userId: string): Promise<string[]> {
    try {
      const { data, error } = await (supabase as any)
        .from('ai_eval_user_seen_questions')
        .select('question_id')
        .eq('user_id', userId);

      if (error) throw error;
      return data.map(d => d.question_id);
    } catch (error) {
      console.error('Error fetching seen questions:', error);
      return [];
    }
  }

  /**
   * Mark questions as seen by user
   */
  private async markQuestionsAsSeen(userId: string, questionIds: string[], type: string): Promise<void> {
    try {
      const records = questionIds.map(id => ({
        user_id: userId,
        question_id: id,
        question_type: type as any
      }));

      const { error } = await (supabase as any)
        .from('ai_eval_user_seen_questions')
        .insert(records);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking questions as seen:', error);
    }
  }

  /**
   * Get question statistics
   */
  async getQuestionStats(): Promise<any> {
    const { data, error } = await supabase
      .from('questions')
      .select('skill, level, count');

    if (error) {
      console.error('Error fetching stats:', error);
      return null;
    }

    return data;
  }
}

export default HybridQuestionService;
