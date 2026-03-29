import React from 'react';
import { cn } from '../../../lib/utils';
import {
  Database, BookOpen, Briefcase, Activity, BarChart2,
  Code2, FileText, ShieldAlert, Settings, ChevronRight, TrendingUp,
} from 'lucide-react';
import type { AdminView } from './types';

interface NavItem { id: AdminView; label: string; icon: React.ReactNode; count?: number; group: string; }

const NAV: NavItem[] = [
  { id: 'mcq_questions',    label: 'MCQ Questions',    icon: <BookOpen   className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'sessions',         label: 'Sessions',         icon: <Activity   className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'results',          label: 'Results',          icon: <BarChart2  className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'cri',              label: 'CRI Dashboard',    icon: <TrendingUp className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'coding_problems',  label: 'Coding Problems',  icon: <Code2      className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'scenarios',        label: 'Scenarios',        icon: <FileText   className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'warnings',         label: 'Warnings',         icon: <ShieldAlert className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'scoring_config',   label: 'Scoring Config',   icon: <Settings   className="w-4 h-4" />, group: 'ai_eval' },
  { id: 'practice_questions', label: 'Practice Qs',   icon: <BookOpen   className="w-4 h-4" />, group: 'legacy' },
  { id: 'careers',          label: 'Careers',          icon: <Briefcase  className="w-4 h-4" />, group: 'legacy' },
];

interface SidebarProps {
  activeView: AdminView;
  onViewChange: (v: AdminView) => void;
  counts: Partial<Record<AdminView, number>>;
}

export function Sidebar({ activeView, onViewChange, counts }: SidebarProps) {
  const groups = [
    { key: 'ai_eval', label: 'AI Eval Tables' },
    { key: 'legacy',  label: 'Legacy Tables' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-slate-950 border-r border-slate-800 flex flex-col z-20 overflow-y-auto">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
            <Database className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white leading-none">AI Eval Admin</p>
            <p className="text-[10px] text-slate-500 mt-0.5">ksjgsgebjnpwyycnptom</p>
          </div>
        </div>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-3 py-4 space-y-5">
        {groups.map(group => (
          <div key={group.key}>
            <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-2 mb-2">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {NAV.filter(n => n.group === group.key).map(item => {
                const active = activeView === item.id;
                const count  = counts[item.id];
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all duration-150 group',
                      active
                        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent',
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}>
                        {item.icon}
                      </span>
                      {item.label}
                    </span>
                    <span className="flex items-center gap-1">
                      {count !== undefined && (
                        <span className={cn(
                          'text-[10px] font-mono px-1.5 py-0.5 rounded',
                          active ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-500',
                        )}>
                          {count > 999 ? `${(count / 1000).toFixed(1)}k` : count}
                        </span>
                      )}
                      {active && <ChevronRight className="w-3 h-3 text-indigo-400" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-slate-800 shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <p className="text-[10px] text-emerald-600">Supabase connected</p>
        </div>
      </div>
    </aside>
  );
}
