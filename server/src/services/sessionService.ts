import { supabase } from '../config/supabase';
import { randomBytes } from 'crypto';

interface EvaluationSession {
  id: string;
  user_id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  skill: string;
  level: string;
  started_at: Date;
  last_activity: Date;
  tab_switches: number;
  metadata: Record<string, any>;
}

import redisConnection from '../config/redisConfig';

export class SessionService {
  private redis = redisConnection;
  private readonly CACHE_TTL = 10 * 60; // 10 minutes (in seconds for Redis)
  /**
   * Create a new evaluation session
   */
  async createSession(
    userId: string,
    assessmentType: 'mcq' | 'coding' | 'scenario',
    skill: string,
    level: string,
    questionIds: string[]
  ): Promise<string> {
    try {
      const { data, error } = await (supabase as any)
        .from('ai_eval_assessment_sessions')
        .insert({
          user_id: userId,
          assessment_type: assessmentType,
          status: 'active',
          metadata: { 
            question_ids: questionIds,
            skill: skill,
            level: (level.toLowerCase() === 'beginner') ? 'easy' : (level.toLowerCase() === 'advanced') ? 'hard' : 'medium',
            last_activity: new Date().toISOString(),
            tab_switches: 0
          }
        })
        .select('id')
        .single();

      if (error) {
        console.error('Error creating assessment session:', error);
        throw new Error(`Failed to create session: ${error.message}`);
      }

      const sessionId = data.id;
      console.log(`✅ Created assessment session: ${sessionId}`);
      return sessionId;
    } catch (err) {
      console.error('Fatal error in createSession:', err);
      throw err;
    }
  }

  /**
   * Validate session - check if still active
   */
  async validateSession(sessionId: string): Promise<boolean> {
    const { data, error } = await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('status', 'active')
      .single();

    if (error || !data) {
      return false;
    }

    const startedAt = new Date((data as any).started_at);
    const now = new Date();
    const hoursDiff = (now.getTime() - startedAt.getTime()) / (1000 * 60 * 60);

    if (hoursDiff > 2) {
      await this.invalidateSession(sessionId, 'terminated');
      return false;
    }

    await this.updateActivity(sessionId);
    return true;
  }

  async updateActivity(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session) return;

    const metadata = { ...(session.metadata || {}), last_activity: new Date().toISOString() };

    await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .update({
        metadata: metadata
      })
      .eq('id', sessionId);
  }

  async recordTabSwitch(sessionId: string): Promise<number> {
    const session = await this.getSession(sessionId);
    const metadata = session?.metadata || {};
    const newCount = ((metadata as any).tab_switches || 0) + 1;

    await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .update({
        metadata: { ...metadata, tab_switches: newCount, last_activity: new Date().toISOString() }
      })
      .eq('id', sessionId);

    console.log(`⚠️ Tab switch detected! Count: ${newCount}`);
    
    if (newCount >= 3) {
      await this.invalidateSession(sessionId, 'terminated');
      return -1;
    }

    return newCount;
  }

  async invalidateSession(sessionId: string, status: 'terminated' | 'paused'): Promise<void> {
    await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .update({
        status: status,
        completed_at: new Date().toISOString()
      })
      .eq('id', sessionId);

    console.log(`❌ Session invalidated: ${sessionId} (Status: ${status})`);
  }

  /**
   * Get session details
   */
  async getSession(sessionId: string): Promise<EvaluationSession | null> {
    const cacheKey = `session:${sessionId}`;
    
    try {
      // Check Redis cache first
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached) as EvaluationSession;
      }

      const { data, error } = await (supabase as any)
        .from('ai_eval_assessment_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (error || !data) {
        return null;
      }

      const session = data as EvaluationSession;
      // Update Redis cache with TTL
      await this.redis.set(cacheKey, JSON.stringify(session), 'EX', this.CACHE_TTL);
      
      return session;
    } catch (err) {
      console.error('Redis Cache Error in getSession:', err);
      // Fail gracefully and use database directly if Redis is down
      const { data } = await (supabase as any).from('ai_eval_assessment_sessions').select('*').eq('id', sessionId).single();
      return data as EvaluationSession;
    }
  }

  async getUserSeenQuestions(
    userId: string,
    skill: string,
    level: string
  ): Promise<string[]> {
    const dbLevel = (level.toLowerCase() === 'beginner') ? 'easy' : (level.toLowerCase() === 'advanced') ? 'hard' : 'medium';
    
    const { data, error } = await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .select('metadata')
      .eq('user_id', userId);
    
    // Filtering manually as skill/level are now in metadata
    if (error || !data) {
      return [];
    }

    const filteredData = data.filter((s: any) => {
      const m = s.metadata as any;
      return m && m.skill === skill && m.level === dbLevel;
    });

    const allQuestionIds = filteredData.flatMap((session: any) => (session.metadata as any)?.question_ids || []) as string[];
    return [...new Set(allQuestionIds)];
  }

  /**
   * Complete session successfully
   */
  async completeSession(sessionId: string): Promise<void> {
    await (supabase as any)
      .from('ai_eval_assessment_sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', sessionId);

    console.log(`✅ Session completed: ${sessionId}`);
  }
}

export default SessionService;
