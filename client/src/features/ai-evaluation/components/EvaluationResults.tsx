import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Lightbulb, CheckCircle2, ChevronRight, Share2, Printer } from 'lucide-react';
import Confetti from 'react-confetti';

export const EvaluationResults: React.FC = () => {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const fetchLatestResult = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('ai_eval_scores')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      setResult(data);
      setLoading(false);
      if (data?.final_cri_score > 70) setShowConfetti(true);
    };

    fetchLatestResult();
  }, []);

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-950">
      <div className="space-y-4 text-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto" />
        <p className="text-slate-400">Loading AI Insights...</p>
      </div>
    </div>
  );

  if (!result) return (
    <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400">
      No evaluation record found.
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-200">
      {showConfetti && <Confetti recycle={false} numberOfPieces={500} gravity={0.1} colors={['#6366f1', '#a855f7', '#3b82f6']} />}
      
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Badge variant="outline" className="mb-2 bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
              Technical Benchmarking Complete
            </Badge>
            <h1 className="text-3xl font-extrabold text-white md:text-4xl">Your AI Evaluation Insights</h1>
            <p className="text-slate-400 mt-2">Comprehensive performance analysis for your {result.skill_id} focus.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" className="bg-slate-900 border-slate-800 text-slate-300">
              <Printer className="mr-2 h-4 w-4" /> Download Report
            </Button>
            <Button variant="outline" size="sm" className="bg-slate-900 border-slate-800 text-slate-300">
              <Share2 className="mr-2 h-4 w-4" /> Share
            </Button>
          </div>
        </div>

        {/* Score Reveal Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="grid gap-6 md:grid-cols-3"
        >
          <Card className="md:col-span-1 border-indigo-500/30 bg-indigo-500/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <Trophy className="h-12 w-12 text-indigo-500/20" />
            </div>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-indigo-400 uppercase tracking-widest">
                Cognitive Readiness Index (CRI)
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center py-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 10, stiffness: 100 }}
                className="relative flex h-40 w-40 items-center justify-center rounded-full border-8 border-indigo-500/10 bg-indigo-500/5 shadow-2xl shadow-indigo-500/20"
              >
                <div className="text-center">
                  <span className="text-5xl font-black text-white">{Math.round(result.final_cri_score)}</span>
                  <div className="text-xs text-indigo-400 font-bold uppercase mt-1">CRI SCORE</div>
                </div>
              </motion.div>
              <p className="mt-8 text-center text-sm text-slate-400 italic">
                “Excellent performance in strategic scenarios. Slight room for optimization in Hard-level coding.”
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-2 border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-400" /> Multi-Phase Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 pt-4">
              {/* MCQ Score */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-semibold text-slate-300">Phase 1: MCQ Fundamentals</span>
                  <span className="text-sm font-bold text-white">{Math.round(result.mcq_score_details.score || 0)}%</span>
                </div>
                <Progress value={result.mcq_score_details.score || 0} className="h-2 bg-slate-800" />
              </div>
              
              {/* Coding Score */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-semibold text-slate-300">Phase 2: Tiered Coding Challenges</span>
                  <span className="text-sm font-bold text-white">{Math.round(result.coding_score_details.score || 0)}%</span>
                </div>
                <Progress value={result.coding_score_details.score || 0} className="h-2 bg-slate-800" />
              </div>

              {/* Scenario Score */}
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <span className="text-sm font-semibold text-slate-300">Phase 3: Tactical Scenarios</span>
                  <span className="text-sm font-bold text-white">{Math.round(result.scenario_score_details.score || 0)}%</span>
                </div>
                <Progress value={result.scenario_score_details.score || 0} className="h-2 bg-slate-800" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Tutoring Section */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-slate-800 bg-slate-900/40">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" /> Key Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex gap-3 text-slate-400 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                  Strong command of foundational React patterns and state management.
                </li>
                <li className="flex gap-3 text-slate-400 text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                  Exceptional strategic decision-making in disaster recovery scenarios.
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/40">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-orange-400" /> AI-Generated Roadmap
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-xs text-slate-500 mb-2 italic">Based on your evaluation, we recommend prioritizing these 3 steps:</p>
                <div className="space-y-3">
                  <div className="group flex items-center justify-between rounded-lg bg-slate-800/20 p-3 border border-slate-800/80 transition-all hover:bg-slate-800/40 cursor-pointer">
                    <span className="text-sm text-slate-300">Mastering Advanced Graph Algorithms</span>
                    <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-400" />
                  </div>
                  <div className="group flex items-center justify-between rounded-lg bg-slate-800/20 p-3 border border-slate-800/80 transition-all hover:bg-slate-800/40 cursor-pointer">
                    <span className="text-sm text-slate-300">Deep-dive into Low-level Concurrency</span>
                    <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-400" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center pt-8 pb-12">
          <Button 
            onClick={() => window.location.href = '/dashboard'}
            className="bg-slate-800 hover:bg-slate-700 text-white font-bold h-12 px-12 rounded-full border border-slate-700"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};
