import React, { useState, useEffect } from 'react';
import { useEvaluation } from '../context/EvaluationContext';
import { MCQQuestion } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { ChevronLeft, ChevronRight, Timer } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MCQWorkspaceProps {
  questions: MCQQuestion[];
}

export const MCQWorkspace: React.FC<MCQWorkspaceProps> = ({ questions }) => {
  const { session, updateMCQResponse, updatePhase } = useEvaluation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes

  useEffect(() => {
    if (timeLeft <= 0) {
      updatePhase('coding');
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, updatePhase]);

  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  const progress = ((currentIndex + 1) / questions.length) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const handleSelect = (val: string) => {
    updateMCQResponse(currentQuestion.id, val);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-400">
          <Timer className="h-5 w-5" />
          <span className="font-mono text-xl">
            {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
          </span>
        </div>
        <div className="text-sm text-slate-400">
          Question {currentIndex + 1} of {questions.length}
        </div>
      </div>

      <Progress value={progress} className="h-2 bg-slate-800" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-slate-800 bg-slate-900/50">
            <CardHeader>
              <CardTitle className="text-xl text-white">{currentQuestion.question_text}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup
                value={session?.mcqResponses[currentQuestion.id] || ""}
                onValueChange={handleSelect}
                className="space-y-3"
              >
                {['A', 'B', 'C', 'D'].map((opt) => (
                  <div 
                    key={opt}
                    className={`flex items-center space-x-3 rounded-lg border p-4 transition-all ${
                      session?.mcqResponses[currentQuestion.id] === opt 
                      ? 'border-indigo-500 bg-indigo-500/10' 
                      : 'border-slate-800 bg-slate-900/30'
                    }`}
                  >
                    <RadioGroupItem value={opt} id={`opt-${opt}`} className="text-indigo-500" />
                    <Label htmlFor={`opt-${opt}`} className="flex-1 cursor-pointer text-slate-200">
                      <span className="mr-2 font-bold text-indigo-400">{opt}.</span>
                      {(currentQuestion as any)[`option_${opt.toLowerCase()}`]}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                >
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                
                {currentIndex === questions.length - 1 ? (
                  <Button 
                    onClick={() => updatePhase('coding')}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white"
                  >
                    Next Phase: Coding
                  </Button>
                ) : (
                  <Button
                    onClick={() => setCurrentIndex(i => Math.min(questions.length - 1, i + 1))}
                    className="bg-slate-800 hover:bg-slate-700 text-white"
                  >
                    Next Question <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
