import React, { useState } from 'react';
import { useEvaluation } from '../context/EvaluationContext';
import { Scenario } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Target, Send, ChevronLeft, ChevronRight, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScenarioWorkspaceProps {
  scenarios: Scenario[];
}

export const ScenarioWorkspace: React.FC<ScenarioWorkspaceProps> = ({ scenarios }) => {
  const { session, updateScenarioResponse, submitAssessment } = useEvaluation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentScenario = scenarios[currentIndex];
  if (!currentScenario) return null;

  const currentResponse = session?.scenarioResponses[currentScenario.id] || "";
  const wordCount = currentResponse.split(/\s+/).filter(w => w.length > 0).length;

  const handleNext = () => {
    if (currentIndex < scenarios.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      submitAssessment();
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-400">
          <Briefcase className="h-5 w-5" />
          <span className="font-bold">Phase 3: Tactical Scenarios</span>
        </div>
        <div className="text-sm text-slate-400">
          Scenario {currentIndex + 1} of {scenarios.length}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Left: Scenario Text */}
            <div className="md:col-span-2 space-y-6">
              <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl text-white">{currentScenario.title}</CardTitle>
                    <Badge className={
                      currentScenario.difficulty === 'easy' ? 'bg-green-500/20 text-green-400' :
                      currentScenario.difficulty === 'medium' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-red-500/20 text-red-400'
                    }>
                      {currentScenario.difficulty.toUpperCase()}
                    </Badge>
                  </div>
                  <CardDescription className="text-slate-400 line-clamp-2">
                    {currentScenario.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-slate-800/30 p-4 text-slate-300 leading-relaxed border border-slate-800">
                    {currentScenario.scenario_text}
                  </div>
                  
                  <div className="space-y-3">
                    <Label className="text-slate-400">Your Proposed Action / Response</Label>
                    <Textarea
                      placeholder="Detail your strategy, technical steps, and reasoning..."
                      className="min-h-[250px] bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500"
                      value={currentResponse}
                      onChange={(e) => updateScenarioResponse(currentScenario.id, e.target.value)}
                    />
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>Minimum 50 words recommended</span>
                      <span className={wordCount >= 50 ? 'text-green-500' : 'text-orange-500'}>
                        {wordCount} words
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="border-slate-700 bg-slate-800 text-white hover:bg-slate-700"
                >
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                
                <Button 
                  onClick={handleNext}
                  disabled={wordCount < 10}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 shadow-lg shadow-indigo-500/20"
                >
                  {currentIndex === scenarios.length - 1 ? (
                    <>Final Submit <Send className="ml-2 h-4 w-4" /></>
                  ) : (
                    <>Next Scenario <ChevronRight className="ml-2 h-4 w-4" /></>
                  )}
                </Button>
              </div>
            </div>

            {/* Right: Evaluation Criteria */}
            <div className="space-y-6">
              <Card className="border-indigo-500/20 bg-indigo-500/5">
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-indigo-400 uppercase flex items-center gap-2">
                    <Target className="h-4 w-4" /> Scoring Focus
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    {Object.entries(currentScenario.evaluation_criteria).map(([criterion, weight]) => (
                      <li key={criterion} className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-300">
                          <span className="capitalize">{criterion.replace('_', ' ')}</span>
                          <span className="text-indigo-400 font-mono">{(weight as number * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={(weight as number * 100)} className="h-1 bg-slate-800" />
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-xs text-slate-500 italic">
                    Note: Your response will be evaluated by our AI agent based on these weighted parameters.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
