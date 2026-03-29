import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Clock, CheckCircle, AlertCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { MCQQuestion, MCQResponse } from '../../services/aiEvaluationSimpleService';
import { AIEvaluationAPI } from '../../api/aiEvaluationApi';
import { useAssessmentSession } from '../../contexts/AssessmentSessionContext';
import { cn } from '../../lib/utils';

interface MCQAssessmentProps {
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  questionLimit?: number;
  onComplete?: (responses: MCQResponse[]) => void;
}

export const MCQAssessment: React.FC<MCQAssessmentProps> = ({
  difficulty,
  category,
  questionLimit = 20,
  onComplete
}) => {
  const { currentSession, isSessionActive, sessionTimeElapsed } = useAssessmentSession();
  
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [responses, setResponses] = useState<MCQResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [difficulty, category, questionLimit]);

  useEffect(() => {
    setQuestionStartTime(Date.now());
    setSelectedAnswer(null);
  }, [currentQuestionIndex]);

  const loadQuestions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await AIEvaluationAPI.getMCQQuestions(difficulty, category, questionLimit);
      
      if (response.success && response.data) {
        setQuestions(response.data);
      } else {
        setError(response.error || 'Failed to load questions');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!selectedAnswer || !currentSession || !isSessionActive) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const currentQuestion = questions[currentQuestionIndex];
      const responseTime = Date.now() - questionStartTime;

      const response = await AIEvaluationAPI.submitMCQResponse(
        currentSession.id,
        currentQuestion.id,
        currentSession.user_id,
        selectedAnswer,
        responseTime
      );

      if (response.success && response.data) {
        const newResponses = [...responses, response.data];
        setResponses(newResponses);

        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
          setShowResults(true);
          if (onComplete) {
            onComplete(newResponses);
          }
        }
      } else {
        setError(response.error || 'Failed to submit answer');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading questions...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadQuestions} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (questions.length === 0) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <p className="text-slate-600 dark:text-slate-400">No questions available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle>MCQ Assessment</CardTitle>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{formatTime(sessionTimeElapsed)}</span>
        </div>
      </CardHeader>
      <CardContent>
        <Progress value={(currentQuestionIndex + 1) / questions.length * 100} className="mb-4" />
        <p className="mb-4">Question {currentQuestionIndex + 1} of {questions.length}</p>
        
        {questions[currentQuestionIndex] && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">{questions[currentQuestionIndex].question_text}</h3>
            
            <div className="space-y-2">
              {[
                { key: 'A' as const, text: questions[currentQuestionIndex].option_a },
                { key: 'B' as const, text: questions[currentQuestionIndex].option_b },
                { key: 'C' as const, text: questions[currentQuestionIndex].option_c },
                { key: 'D' as const, text: questions[currentQuestionIndex].option_d }
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => setSelectedAnswer(option.key)}
                  className={cn(
                    "w-full p-3 text-left rounded border-2 transition-colors",
                    selectedAnswer === option.key
                      ? "border-brand bg-brand/10"
                      : "border-gray-200 hover:border-brand/50"
                  )}
                >
                  <span className="font-medium mr-2">{option.key}.</span>
                  {option.text}
                </button>
              ))}
            </div>

            <Button
              onClick={submitAnswer}
              disabled={!selectedAnswer || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? 'Submitting...' : 
               currentQuestionIndex === questions.length - 1 ? 'Complete Assessment' : 'Next Question'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MCQAssessment;