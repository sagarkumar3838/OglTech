import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { McqQuestionsView }   from './views/McqQuestionsView';
import { SessionsView }       from './views/SessionsView';
import { ResultsView }        from './views/ResultsView';
import { WarningsView }       from './views/WarningsView';
import { CRIView }            from './views/CRIView';
import { QuestionsTable }     from './QuestionsTable';   // practice_questions
import { CareersTable }       from './CareersTable';
import type { AdminView }     from './types';
import {
  BookOpen, Activity, BarChart2, Code2,
  FileText, ShieldAlert, Settings, Briefcase, TrendingUp,
} from 'lucide-react';

const VIEW_META: Record<AdminView, { label: string; icon: React.ReactNode; description: string }> = {
  mcq_questions:    { label: 'MCQ Questions',    icon: <BookOpen    className="w-4 h-4" />, description: 'Manage ai_eval_mcq_questions — seed, filter, delete.' },
  sessions:         { label: 'Sessions',         icon: <Activity    className="w-4 h-4" />, description: 'Live assessment sessions with status and anti-cheat data.' },
  results:          { label: 'Results',          icon: <BarChart2   className="w-4 h-4" />, description: 'CRI scores, percentiles, and completion status per user.' },
  cri:              { label: 'CRI Dashboard',    icon: <TrendingUp  className="w-4 h-4" />, description: 'Career Readiness Index — Manager & Technical views with formula breakdown.' },
  coding_problems:  { label: 'Coding Problems',  icon: <Code2       className="w-4 h-4" />, description: 'Programming challenges with test cases.' },
  scenarios:        { label: 'Scenarios',        icon: <FileText    className="w-4 h-4" />, description: 'Real-world scenario assessments.' },
  warnings:         { label: 'Warnings',         icon: <ShieldAlert className="w-4 h-4" />, description: 'Anti-cheat violations and severity tracking.' },
  scoring_config:   { label: 'Scoring Config',   icon: <Settings    className="w-4 h-4" />, description: 'CRI scoring weights and configuration.' },
  practice_questions: { label: 'Practice Questions', icon: <BookOpen className="w-4 h-4" />, description: '13,934 practice questions from the legacy table.' },
  careers:          { label: 'Careers',          icon: <Briefcase   className="w-4 h-4" />, description: 'Career paths and required skill sets.' },
};

// Placeholder for views not yet built
function ComingSoon({ label }: { label: string }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <Settings className="w-5 h-5 text-slate-300" />
        </div>
        <p className="text-sm font-medium text-slate-500">{label} view</p>
        <p className="text-xs text-slate-400 mt-1">Coming next — approve to build</p>
      </div>
    </div>
  );
}

export default function AIEvalDashboard() {
  const [activeView, setActiveView] = useState<AdminView>('mcq_questions');
  const [counts, setCounts] = useState<Partial<Record<AdminView, number>>>({});

  const setCount = useCallback((view: AdminView, n: number) => {
    setCounts(prev => prev[view] === n ? prev : { ...prev, [view]: n });
  }, []);

  const meta = VIEW_META[activeView];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeView={activeView} onViewChange={setActiveView} counts={counts} />

      <main className="flex-1 ml-60 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-slate-200/60 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-slate-400">{meta.icon}</span>
            <div>
              <h1 className="text-sm font-semibold text-slate-800 leading-none">{meta.label}</h1>
              <p className="text-xs text-slate-400 mt-0.5">{meta.description}</p>
            </div>
          </div>
          {counts[activeView] !== undefined && (
            <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
              {counts[activeView]!.toLocaleString()} rows
            </span>
          )}
        </header>

        {/* View */}
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="flex-1 flex flex-col"
            >
              {activeView === 'mcq_questions'     && <McqQuestionsView   onTotal={n => setCount('mcq_questions', n)} />}
              {activeView === 'sessions'           && <SessionsView       onTotal={n => setCount('sessions', n)} />}
              {activeView === 'results'            && <ResultsView        onTotal={n => setCount('results', n)} />}
              {activeView === 'cri'                && <CRIView />}
              {activeView === 'warnings'           && <WarningsView       onTotal={n => setCount('warnings', n)} />}
              {activeView === 'coding_problems'    && <ComingSoon label="Coding Problems" />}
              {activeView === 'scenarios'          && <ComingSoon label="Scenarios" />}
              {activeView === 'scoring_config'     && <ComingSoon label="Scoring Config" />}
              {activeView === 'practice_questions' && <QuestionsTable onTotalChange={n => setCount('practice_questions', n)} />}
              {activeView === 'careers'            && <CareersTable   onTotalChange={n => setCount('careers', n)} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
