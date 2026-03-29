import React from 'react';
import { useEvaluation } from '../context/EvaluationContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Crown, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export const PremiumGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isPremium } = useEvaluation();

  if (!isPremium) {
    return (
      <div className="flex h-[80vh] items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="max-w-md border-indigo-500/50 bg-slate-900/50 backdrop-blur-xl">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400">
                <Crown className="h-8 w-8" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">Premium Access Only</CardTitle>
              <CardDescription className="text-slate-400">
                The AI Technical Evaluation is part of our Premium SkillEval suite.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-slate-800/50 p-4 border border-slate-700">
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-indigo-400" />
                    <span>20-item adaptive MCQ bank</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-indigo-400" />
                    <span>Multi-tiered coding challenges</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-indigo-400" />
                    <span>Real-world tactical scenarios</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-indigo-400" />
                    <span>Detailed AI performance insights (CRI)</span>
                  </li>
                </ul>
              </div>
              <Button 
                onClick={() => window.location.href = '/contact-admin'}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all hover:scale-[1.02]"
              >
                Contact Admin to Upgrade
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
};
