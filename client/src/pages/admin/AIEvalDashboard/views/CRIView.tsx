import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { Users, Code2, BarChart2, AlertTriangle, CheckCircle2, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { CRIManagerView }   from './CRIManagerView';
import { CRIAnalyticsView } from './CRIAnalyticsView';

// ── Technical View (inlined to avoid TS module cache issues) ──────────────────

interface TechCandidate {
  id: string; name: string; role: string;
  mcq: number; coding: number; scenario: number;
  mfFactor: number; balanceFactor: number;
  tabSwitches: number; timeMinutes: number; flags: string[];
}

const TECH_CANDIDATES: TechCandidate[] = [
  { id:'1', name:'Arjun Sharma',  role:'OGL Frontend Developer', mcq:72, coding:68, scenario:70, mfFactor:0.97, balanceFactor:1.0,  tabSwitches:2, timeMinutes:48, flags:['Low confidence score (36%)','Tab switch detected ×2'] },
  { id:'2', name:'Priya Nair',    role:'OGL Backend Developer',  mcq:88, coding:84, scenario:83, mfFactor:1.0,  balanceFactor:1.0,  tabSwitches:0, timeMinutes:52, flags:[] },
  { id:'3', name:'Rahul Verma',   role:'OGL DevOps Developer',   mcq:40, coding:38, scenario:48, mfFactor:0.85, balanceFactor:0.92, tabSwitches:7, timeMinutes:22, flags:['High tab switch count (×7)','Low integrity (61%)','Unusually fast completion'] },
];

function calcCRI(c: TechCandidate) {
  return Math.round((c.mcq*0.33 + c.coding*0.34 + c.scenario*0.33) * c.mfFactor * c.balanceFactor * 10) / 10;
}

function MiniBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div className={cn('h-full rounded-full', color)}
          initial={{ width: 0 }} animate={{ width: `${value}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }} />
      </div>
      <span className="text-xs font-bold text-slate-700 w-7 text-right">{value}</span>
    </div>
  );
}

function TechRow({ c }: { c: TechCandidate }) {
  const [open, setOpen] = useState(false);
  const cri    = calcCRI(c);
  const rawCRI = Math.round((c.mcq*0.33 + c.coding*0.34 + c.scenario*0.33) * 10) / 10;
  return (
    <>
      <tr className={cn('border-b border-slate-200/60 hover:bg-slate-50/50 transition-colors cursor-pointer', open && 'bg-indigo-50/30')}
        onClick={() => setOpen(o => !o)}>
        <td className="px-4 py-3"><p className="text-sm font-semibold text-slate-800">{c.name}</p><p className="text-xs text-slate-400">{c.role}</p></td>
        <td className="px-4 py-3"><MiniBar value={c.mcq}      color="bg-blue-500" /></td>
        <td className="px-4 py-3"><MiniBar value={c.coding}   color="bg-violet-500" /></td>
        <td className="px-4 py-3"><MiniBar value={c.scenario} color="bg-amber-500" /></td>
        <td className="px-4 py-3 text-center"><span className="text-xs font-mono text-slate-500">{c.mfFactor.toFixed(2)}</span></td>
        <td className="px-4 py-3 text-center"><span className="text-xs font-mono text-slate-500">{c.balanceFactor.toFixed(2)}</span></td>
        <td className="px-4 py-3 text-center">
          <span className={cn('text-lg font-black', cri>=75?'text-emerald-600':cri>=55?'text-amber-600':'text-rose-600')}>{cri}</span>
          {rawCRI !== cri && <span className="block text-[10px] text-slate-400 line-through">{rawCRI}</span>}
        </td>
        <td className="px-4 py-3 text-center">
          {c.flags.length > 0
            ? <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-medium"><AlertTriangle className="w-3.5 h-3.5"/>{c.flags.length}</span>
            : <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto"/>}
        </td>
        <td className="px-4 py-3 text-center">
          {open ? <ChevronUp className="w-4 h-4 text-slate-400 mx-auto"/> : <ChevronDown className="w-4 h-4 text-slate-400 mx-auto"/>}
        </td>
      </tr>
      {open && (
        <tr className="bg-indigo-50/20">
          <td colSpan={9} className="px-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5 text-indigo-500"/>Formula Trace</p>
                <div className="font-mono text-xs space-y-1.5 text-slate-600">
                  <p>MCQ: <span className="text-blue-600 font-bold">{c.mcq}</span> × 0.33 = <b>{(c.mcq*0.33).toFixed(2)}</b></p>
                  <p>Coding: <span className="text-violet-600 font-bold">{c.coding}</span> × 0.34 = <b>{(c.coding*0.34).toFixed(2)}</b></p>
                  <p>Scenario: <span className="text-amber-600 font-bold">{c.scenario}</span> × 0.33 = <b>{(c.scenario*0.33).toFixed(2)}</b></p>
                  <div className="border-t border-slate-100 pt-1.5 mt-1.5">
                    <p>Raw CRI = <b>{rawCRI}</b></p>
                    <p>× MF ({c.mfFactor}) × Balance ({c.balanceFactor})</p>
                    <p className="text-indigo-600 font-bold mt-1">Final CRI = {cri}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-600 mb-3">Session Stats</p>
                <div className="space-y-2 text-xs text-slate-600">
                  {[
                    { label:'Tab Switches', val: c.tabSwitches, cls: c.tabSwitches>3?'text-rose-600':c.tabSwitches>0?'text-amber-600':'text-emerald-600' },
                    { label:'Time Taken',   val: `${c.timeMinutes} min`, cls:'text-slate-700' },
                    { label:'MF Factor',    val: c.mfFactor.toFixed(2),  cls: c.mfFactor<0.9?'text-rose-600':'text-emerald-600' },
                    { label:'Balance',      val: c.balanceFactor.toFixed(2), cls: c.balanceFactor<0.95?'text-amber-600':'text-emerald-600' },
                  ].map(r => (
                    <div key={r.label} className="flex justify-between">
                      <span>{r.label}</span><span className={cn('font-bold', r.cls)}>{r.val}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-amber-500"/>Integrity Flags</p>
                {c.flags.length === 0
                  ? <div className="flex items-center gap-2 text-xs text-emerald-600"><CheckCircle2 className="w-4 h-4"/>No flags detected</div>
                  : <ul className="space-y-1.5">{c.flags.map((f,i) => <li key={i} className="flex items-start gap-1.5 text-xs text-amber-700"><AlertTriangle className="w-3 h-3 mt-0.5 shrink-0"/>{f}</li>)}</ul>}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function CRITechnicalView() {
  return (
    <div>
      <div className="mb-4 flex items-start gap-2">
        <Info className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0"/>
        <div>
          <p className="text-sm font-bold text-slate-800">Technical Deep-Dive</p>
          <p className="text-xs text-slate-500">Click any row to expand formula trace, session stats, and integrity flags.</p>
        </div>
      </div>
      <div className="rounded-xl border border-slate-200/60 shadow-sm bg-white overflow-hidden">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200/60 bg-slate-50/70">
              {['Candidate','MCQ (33%)','Coding (34%)','Scenario (33%)','MF Factor','Balance','CRI','Flags',''].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TECH_CANDIDATES.map(c => <TechRow key={c.id} c={c} />)}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"/>CRI ≥ 75 — Hire Ready</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"/>CRI 55–74 — Review</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"/>CRI &lt; 55 — Not Suitable</span>
      </div>
    </div>
  );
}

// ── Main CRI View ─────────────────────────────────────────────────────────────

type CRITab = 'analytics' | 'manager' | 'technical';

export function CRIView() {
  const [tab, setTab] = useState<CRITab>('analytics');

  const tabs: { id: CRITab; label: string; icon: React.ReactNode }[] = [
    { id: 'analytics', label: 'Analytics',     icon: <BarChart2 className="w-3.5 h-3.5"/> },
    { id: 'manager',   label: 'Manager View',  icon: <Users     className="w-3.5 h-3.5"/> },
    { id: 'technical', label: 'Technical View',icon: <Code2     className="w-3.5 h-3.5"/> },
  ];

  return (
    <div className="flex flex-col h-full overflow-auto">
      <div className="flex items-center gap-1 mb-5 bg-slate-100 p-1 rounded-lg w-fit shrink-0">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={cn('flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all',
              tab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}
          exit={{ opacity:0, y:-6 }} transition={{ duration:0.18 }} className="flex-1">
          {tab === 'analytics' && <CRIAnalyticsView />}
          {tab === 'manager'   && <CRIManagerView />}
          {tab === 'technical' && <CRITechnicalView />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
