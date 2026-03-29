import React, { useEffect } from 'react';
import { useEvaluation } from '../context/EvaluationContext';
import { toast } from 'sonner';

export const AssessmentProctor: React.FC = () => {
  const { session, recordViolation } = useEvaluation();

  useEffect(() => {
    // Only active during the assessment phases
    if (!session || session.phase === 'setup' || session.phase === 'completed') return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        recordViolation('tab-switch');
      }
    };

    const handleBlur = () => {
      recordViolation('window-blur');
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [session, recordViolation]);

  return null; // Invisible component
};
