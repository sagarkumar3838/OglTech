import React from 'react';
import { useEvaluation } from '../context/EvaluationContext';
import { useQuestions } from '../hooks/useQuestions';
import { PremiumGate } from './PremiumGate';
import { AssessmentProctor } from './AssessmentProctor';
import { MCQWorkspace } from './MCQWorkspace';
import { CodingWorkspace } from './CodingWorkspace';
import { ScenarioWorkspace } from './ScenarioWorkspace';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, BrainCircuit, Rocket, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AIEvaluationFlow: React.FC = () => {
  const { session, startSession, isPremium } = useEvaluation();
  const { mcqs, coding, scenarios, loading: questionsLoading } = useQuestions(session?.skill || "", session?.career || "");
  const [selectedCareer, setSelectedCareer] = React.useState<string>("");
  const [selectedSkill, setSelectedSkill] = React.useState<string>("");
  const [isGenerating, setIsGenerating] = React.useState(false);

  const handleStart = async () => {
    setIsGenerating(true);
    await startSession(selectedCareer, selectedSkill);
    setIsGenerating(false);
  };

  const careers = ["Frontend", "Backend", "DevOps", "Data Science", "Mobile"];
  const skillsMap: Record<string, string[]> = {
    "Frontend": ["React", "Vue", "Angular", "TypeScript"],
    "Backend": ["Node.js", "Python", "Go", "Java"],
    "DevOps": ["Docker", "Kubernetes", "AWS", "Terraform"],
    "Data Science": ["Machine Learning", "Pandas", "PyTorch"],
    "Mobile": ["React Native", "Flutter", "Swift"]
  };

  if (!session) {
    return (
      <PremiumGate>
        <div className="flex min-h-[80vh] items-center justify-center p-6 bg-slate-950">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl px-6 py-12 text-center"
          >
            <div className="mb-8 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">
              <BrainCircuit className="h-10 w-10" />
            </div>
            <h1 className="mb-4 text-4xl font-extrabold text-white sm:text-5xl">
              Advanced AI Technical Evaluation
            </h1>
            <p className="mb-12 text-lg text-slate-400 max-w-lg mx-auto">
              Our high-stakes evaluation system benchmarks your skills across MCQs, real-time IDE coding, and tactical scenarios. 
              <span className="text-indigo-400 font-semibold ml-1 italic">Premium Evaluation Feature</span>
            </p>

            <Card className="border-slate-800 bg-slate-900/40 backdrop-blur-md text-left">
              <CardContent className="pt-6 space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Career Path</label>
                    <Select onValueChange={setSelectedCareer}>
                      <SelectTrigger className="bg-slate-950 border-slate-800 text-white">
                        <SelectValue placeholder="Choose Career" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800 text-white">
                        {careers.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Primary Skill</label>
                    <Select onValueChange={setSelectedSkill} disabled={!selectedCareer}>
                      <SelectTrigger className="bg-slate-950 border-slate-800 text-white">
                        <SelectValue placeholder="Skill focus" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-800 text-white">
                        {selectedCareer && skillsMap[selectedCareer]?.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="rounded-lg bg-indigo-500/5 border border-indigo-500/10 p-4 text-sm text-slate-400 flex gap-3">
                    <ShieldCheck className="h-5 w-5 text-indigo-400 flex-shrink-0" />
                    <div>
                      <span className="text-indigo-300 font-semibold block mb-1">Strict Proctoring Enabled</span>
                      Leaving the assessment window or copy-pasting will result in a violation and immediate session reset.
                    </div>
                  </div>
                  
                  <Button 
                    size="lg" 
                    disabled={!selectedSkill || isGenerating}
                    onClick={handleStart}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-14 text-lg shadow-xl shadow-indigo-500/20"
                  >
                    {isGenerating ? "Generating Assessment..." : "Start Assessment"}
                    {!isGenerating && <Rocket className="ml-2 h-5 w-5" />}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </PremiumGate>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <AssessmentProctor />
      
      <AnimatePresence mode="wait">
        {session.phase === 'mcq' && (
          <motion.div key="mcq" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <MCQWorkspace questions={mcqs} />
          </motion.div>
        )}
        
        {session.phase === 'coding' && (
          <motion.div key="coding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <CodingWorkspace problems={coding} />
          </motion.div>
        )}
        
        {session.phase === 'scenario' && (
          <motion.div key="scenario" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ScenarioWorkspace scenarios={scenarios} />
          </motion.div>
        )}

        {(session.phase === 'submitting' || session.phase === 'completed') && (
          <motion.div 
            key="submitting" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex h-[80vh] flex-col items-center justify-center space-y-6 text-center"
          >
            <div className="relative">
              <div className="absolute inset-0 animate-ping rounded-full bg-indigo-500/20" />
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 ring-4 ring-indigo-500/20">
                <Sparkles className="h-12 w-12 animate-pulse" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Analyzing Your Performance</h2>
              <p className="text-slate-400 max-w-md mx-auto">
                Our AI model is calculating your Cognitive Readiness Index (CRI) and generating personalized tutorial insights.
              </p>
            </div>
            {session.phase === 'completed' && (
              <Button onClick={() => window.location.href = '/dashboard/ai-eval/results'} className="bg-indigo-600 hover:bg-indigo-500">
                View Final Insights
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
