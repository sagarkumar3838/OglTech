import { useState, useEffect } from 'react';
import { supabase } from '../../../config/supabase';
import { MCQQuestion, CodingProblem, Scenario } from '../types';

export const useQuestions = (skill: string, career: string) => {
  const [mcqs, setMcqs] = useState<MCQQuestion[]>([]);
  const [coding, setCoding] = useState<CodingProblem[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        // 1. Fetch 20 randomized MCQs for the skill
        const { data: mcqData } = await supabase
          .from('ai_eval_mcq_questions')
          .select('*')
          .eq('category', skill)
          .limit(20);
        
        // 2. Fetch 3 coding problems (Easy, Medium, Hard)
        const { data: codeData } = await supabase
          .from('ai_eval_coding_problems')
          .select('*')
          .contains('metadata', { skill })
          .order('difficulty', { ascending: true });

        // 3. Fetch 3 scenarios (Easy, Medium, Hard)
        const { data: scenarioData } = await supabase
          .from('ai_eval_scenarios')
          .select('*')
          .eq('category', skill)
          .order('difficulty', { ascending: true });

        setMcqs(mcqData || []);
        setCoding(codeData || []);
        setScenarios(scenarioData || []);
      } catch (err) {
        console.error("❌ Failed to fetch questions:", err);
      } finally {
        setLoading(false);
      }
    };

    if (skill) fetchAll();
  }, [skill, career]);

  return { mcqs, coding, scenarios, loading };
};
