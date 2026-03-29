import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AssessmentPhase, AssessmentSession, MCQQuestion, CodingProblem, Scenario } from '../types';
import { supabase } from '../../../config/supabase';
import { toast } from 'sonner';

interface EvaluationContextType {
  session: AssessmentSession | null;
  startSession: (career: string, skill: string) => Promise<void>;
  updatePhase: (phase: AssessmentPhase) => void;
  updateMCQResponse: (questionId: string, answer: string) => void;
  updateCodingSubmission: (problemId: string, code: string) => void;
  updateScenarioResponse: (scenarioId: string, response: string) => void;
  recordViolation: (type: string) => void;
  submitAssessment: () => Promise<void>;
  isPremium: boolean;
}

const EvaluationContext = createContext<EvaluationContextType | undefined>(undefined);

export const EvaluationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  // Check premium status on load
  useEffect(() => {
    const checkPremium = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('user_profiles')
          .select('is_premium')
          .eq('user_id', user.id)
          .single();
        setIsPremium(data?.is_premium || false);
      }
    };
    checkPremium();
  }, []);

  const startSession = async (career: string, skill: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      // 1. Trigger AI Generation Backend
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/ai-eval/assessment/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, career, skill })
      });

      if (!response.ok) throw new Error("AI Generation failed.");
      const data = await response.json();

      // 2. Set local session only after backend is ready
      const newSession: AssessmentSession = {
        id: data.session_id,
        userId: user.id,
        career,
        skill,
        phase: 'mcq',
        startTime: Date.now(),
        mcqResponses: {},
        codingSubmissions: {},
        scenarioResponses: {},
        violations: 0
      };

      setSession(newSession);
      toast.success("AI Assessment generated! Phase 1: MCQ (20 Questions)");
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate assessment. Please try again.");
    }
  };

  const updatePhase = (phase: AssessmentPhase) => {
    setSession(prev => prev ? { ...prev, phase } : null);
  };

  const updateMCQResponse = (questionId: string, answer: string) => {
    setSession(prev => prev ? {
      ...prev,
      mcqResponses: { ...prev.mcqResponses, [questionId]: answer }
    } : null);
  };

  const updateCodingSubmission = (problemId: string, code: string) => {
    setSession(prev => prev ? {
      ...prev,
      codingSubmissions: { ...prev.codingSubmissions, [problemId]: code }
    } : null);
  };

  const updateScenarioResponse = (scenarioId: string, response: string) => {
    setSession(prev => prev ? {
      ...prev,
      scenarioResponses: { ...prev.scenarioResponses, [scenarioId]: response }
    } : null);
  };

  const recordViolation = useCallback((type: string) => {
    setSession(prev => {
      if (!prev) return null;
      const newViolations = prev.violations + 1;
      
      if (type === 'tab-switch') {
        toast.error("Tab switch detected! Session terminated and reset.", {
          description: "Anti-cheat rules strictly prohibit leaving the assessment window."
        });
        return null; // Immediately reset session
      }
      
      return { ...prev, violations: newViolations };
    });
  }, []);

  const submitAssessment = async () => {
    if (!session) return;
    updatePhase('submitting');
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/v1/ai-eval/assessment/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: session.userId,
          session_id: session.id,
          mcq_responses: Object.entries(session.mcqResponses).map(([id, ans]) => ({ id, ans })),
          coding_submissions: Object.entries(session.codingSubmissions).map(([id, code]) => ({ id, code })),
          scenario_responses: Object.entries(session.scenarioResponses).map(([id, text]) => ({ id, text }))
        })
      });
      
      if (response.ok) {
        updatePhase('completed');
        toast.success("Assessment submitted successfully!");
      } else {
        throw new Error("Submission failed.");
      }
    } catch (error) {
      toast.error("An error occurred during submission. Please try again.");
      updatePhase('scenario');
    }
  };

  return (
    <EvaluationContext.Provider value={{
      session,
      startSession,
      updatePhase,
      updateMCQResponse,
      updateCodingSubmission,
      updateScenarioResponse,
      recordViolation,
      submitAssessment,
      isPremium
    }}>
      {children}
    </EvaluationContext.Provider>
  );
};

export const useEvaluation = () => {
  const context = useContext(EvaluationContext);
  if (!context) throw new Error('useEvaluation must be used within EvaluationProvider');
  return context;
};
