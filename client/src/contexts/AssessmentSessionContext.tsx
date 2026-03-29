/**
 * Assessment Session Context
 * Manages assessment session state across the application
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AssessmentSession } from '../services/aiEvaluationSimpleService';
import { AIEvaluationAPI } from '../api/aiEvaluationApi';
import { useAuth } from './AuthContext';

interface AssessmentSessionContextType {
  currentSession: AssessmentSession | null;
  isLoading: boolean;
  error: string | null;
  
  // Session management
  createSession: (assessmentType: 'mcq' | 'coding' | 'scenario', metadata?: Record<string, any>) => Promise<boolean>;
  loadSession: (sessionId: string) => Promise<boolean>;
  updateSessionStatus: (status: 'active' | 'paused' | 'completed' | 'terminated') => Promise<boolean>;
  completeSession: () => Promise<boolean>;
  clearSession: () => void;
  
  // Session state
  isSessionActive: boolean;
  sessionTimeElapsed: number;
  
  // Progress tracking
  questionsAnswered: number;
  totalQuestions: number;
  progressPercentage: number;
}

const AssessmentSessionContext = createContext<AssessmentSessionContextType | undefined>(undefined);

interface AssessmentSessionProviderProps {
  children: ReactNode;
}

export const AssessmentSessionProvider: React.FC<AssessmentSessionProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [currentSession, setCurrentSession] = useState<AssessmentSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionTimeElapsed, setSessionTimeElapsed] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);

  // Timer for tracking session time
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentSession && currentSession.status === 'active') {
      interval = setInterval(() => {
        const startTime = new Date(currentSession.started_at);
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setSessionTimeElapsed(elapsed);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [currentSession]);

  const createSession = async (
    assessmentType: 'mcq' | 'coding' | 'scenario',
    metadata: Record<string, any> = {}
  ): Promise<boolean> => {
    if (!user) {
      setError('User not authenticated');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await AIEvaluationAPI.createSession(user.id, assessmentType, metadata);
      
      if (response.success && response.data) {
        setCurrentSession(response.data);
        setSessionTimeElapsed(0);
        setQuestionsAnswered(0);
        
        // Set default total questions based on assessment type
        const defaultTotals = {
          mcq: 20,
          coding: 5,
          scenario: 3
        };
        setTotalQuestions(metadata.totalQuestions || defaultTotals[assessmentType]);
        
        return true;
      } else {
        setError(response.error || 'Failed to create session');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const loadSession = async (sessionId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await AIEvaluationAPI.getSession(sessionId);
      
      if (response.success && response.data) {
        setCurrentSession(response.data);
        
        // Calculate elapsed time
        const startTime = new Date(response.data.started_at);
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
        setSessionTimeElapsed(elapsed);
        
        return true;
      } else {
        setError(response.error || 'Failed to load session');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const updateSessionStatus = async (
    status: 'active' | 'paused' | 'completed' | 'terminated'
  ): Promise<boolean> => {
    if (!currentSession) {
      setError('No active session');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const completedAt = status === 'completed' ? new Date().toISOString() : undefined;
      const response = await AIEvaluationAPI.updateSession(currentSession.id, status, completedAt);
      
      if (response.success && response.data) {
        setCurrentSession(response.data);
        return true;
      } else {
        setError(response.error || 'Failed to update session');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const completeSession = async (): Promise<boolean> => {
    if (!currentSession) {
      setError('No active session');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await AIEvaluationAPI.completeAssessment(currentSession.id);
      
      if (response.success) {
        await updateSessionStatus('completed');
        return true;
      } else {
        setError(response.error || 'Failed to complete session');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const clearSession = () => {
    setCurrentSession(null);
    setSessionTimeElapsed(0);
    setQuestionsAnswered(0);
    setTotalQuestions(0);
    setError(null);
  };

  // Computed values
  const isSessionActive = currentSession?.status === 'active';
  const progressPercentage = totalQuestions > 0 ? Math.round((questionsAnswered / totalQuestions) * 100) : 0;

  // Update questions answered when needed (this would be called by question components)
  const updateProgress = (answered: number, total?: number) => {
    setQuestionsAnswered(answered);
    if (total !== undefined) {
      setTotalQuestions(total);
    }
  };

  const contextValue: AssessmentSessionContextType = {
    currentSession,
    isLoading,
    error,
    createSession,
    loadSession,
    updateSessionStatus,
    completeSession,
    clearSession,
    isSessionActive,
    sessionTimeElapsed,
    questionsAnswered,
    totalQuestions,
    progressPercentage
  };

  return (
    <AssessmentSessionContext.Provider value={contextValue}>
      {children}
    </AssessmentSessionContext.Provider>
  );
};

export const useAssessmentSession = (): AssessmentSessionContextType => {
  const context = useContext(AssessmentSessionContext);
  if (context === undefined) {
    throw new Error('useAssessmentSession must be used within an AssessmentSessionProvider');
  }
  return context;
};

export default AssessmentSessionContext;