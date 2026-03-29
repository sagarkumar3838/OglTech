/**
 * CRI Technical View — deep-dive for engineers:
 * Score breakdown table, formula weights, per-dimension radar,
 * integrity flags, raw score vs weighted score comparison.
 */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { Code2, AlertTriangle, CheckCircle2, Info, ChevronDown, ChevronUp } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

interface TechCandidate {
  id: string;
  name: string;
  role: string;
  mcq: number;
  coding: number;
  scenario: number;
  mfFactor: number;
  balanceFactor: number;
  tabSwitches: number;
  timeMinutes: number;
  flags: string[];
}

// ── Mock data ─────────────────────────────────────────────────────────────────

const TECH_CANDIDATES: TechCandidate[] = [
  {
    id: '1', name: 'Arjun Sharma', role: 'OGL Frontend Developer',
    mcq: 72, coding: 68, scenario: 70,
    mfFactor: 0.97, balanceFactor: 1.0,
    tabSwitches: 2, timeMinutes: 48,
    flags: ['Low confidence score (36%)', 'Tab switch detected ×2'],
  },
  {
    id: '2', name: 'Priya Nair', role: 'OGL Backend Developer',
    mcq: 88, coding: 84, scenario: 83,
    mfFactor: 1.0, balanceFactor: 1.0,
    tabSwitches: 0, timeMinutes: 52,
    flags: [],
  },
  {
    id: '3', name: 'Rahul Verma', role: 'OGL DevOps Developer',
    mcq: 40, coding: 38, scenario: 48,
    mfFactor: 0.85, balanceFactor: 0.92,
    tabSwitches: 7, timeMinutes: 22,
    flags: ['High tab switch count (×7)', 'Low integrity (61%)', 'Unusually fast completion'],
  },
];

// ── CRI formula ───────────────────────────────────────────────────────────────

function calcCRI(c: TechCandidate): number {
  const raw = c.mcq * 0.33 + c.coding * 0.34 + c.scenario * 0.33;
  return Math.round(raw * c.mfFactor * c.balanceFactor * 10) / 10;
}

// ── Score bar ─────────────────────────────────────────────────────────────────

function ScoreBar({ value, max = 100, color = 'bg-blue-500' }: { value: number; max?: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div className={cn('h-full rounded-full', color)}
          initial={{ width: 0 }} animate={{ width: `${(value / max) * 100}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }} />
      </div>
      <span className="text-xs font-bold text-slate-700 w-8 text-right">{value}</span>
    </div>
  );
}

// ── Expandable tech row ───────────────────────────────────────────────────────

function TechRow({ candidate }: { candidate: TechCandidate }) {
  const [open, setOpen] = useState(false);
  const cri = calcCRI(candidate);
  const rawCRI = Math.round((candidate.mcq * 0.33 + candidate.coding * 0.34 + candidate.scenario * 0.33) * 10) / 10;
  const hasFlags = candidate.flags.length > 0;

  return (
    <>
      <tr className={cn('border-b border-slate-200/60 hover:bg-slate-50/50 transition-colors cursor-pointer',
        open && 'bg-indigo-50/30')} onClick={() => setOpen(!open)}>
        <td className="px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">{candidate.name}</p>
            <p className="text-xs text-slate-400">{candidate.role}</p>
          </div>
        </td>
        <td className="px-4 py-3">
          <ScoreBar value={candidate.mcq} color="bg-blue-500" />
        </td>
        <td className="px-4 py-3">
          <ScoreBar value={candidate.coding} color="bg-violet-500" />
        </td>
        <td className="px-4 py-3">
          <ScoreBar value={candidate.scenario} color="bg-amber-500" />
        </td>
        <td className="px-4 py-3 text-center">
          <span className="text-xs font-mono text-slate-500">{candidate.mfFactor.toFixed(2)}</span>
        </td>
        <td className="px-4 py-3 text-center">
          <span className="text-xs font-mono text-slate-500">{candidate.balanceFactor.toFixed(2)}</span>
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex flex-col items-center">
            <span className={cn('text-lg font-black',
              cri >= 75 ? 'text-emerald-600' : cri >= 55 ? 'text-amber-600' : 'text-rose-600')}>
              {cri}
            </span>
            {rawCRI !== cri && (
              <span className="text-[10px] text-slate-400 line-through">{rawCRI}</span>
            )}
          </div>
        </td>
        <td className="px-4 py-3 text-center">
          {hasFlags
            ? <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />{candidate.flags.length}
              </span>
            : <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />}
        </td>
        <td className="px-4 py-3 text-center">
          {open ? <ChevronUp className="w-4 h-4 text-slate-400 mx-auto" />
                : <ChevronDown className="w-4 h-4 text-slate-400 mx-auto" />}
        </td>
      </tr>

      {/* Expanded detail row */}
      {open && (
        <tr className="bg-indigo-50/20">
          <td colSpan={9} className="px-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Formula breakdown */}
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-indigo-500" /> Formula Trace
                </p>
                <div className="font-mono text-xs space-y-1.5 text-slate-600">
                  <p>MCQ:      <span className="text-blue-600 font-bold">{candidate.mcq}</span> × 0.33 = <span className="font-bold">{(candidate.mcq * 0.33).toFixed(2)}</span></p>
                  <p>Coding:   <span className="text-violet-600 font-bold">{candidate.coding}</span> × 0.34 = <span className="font-bold">{(candidate.coding * 0.34).toFixed(2)}</span></p>
                  <p>Scenario: <span className="text-amber-600 font-bold">{candidate.scenario}</span> × 0.33 = <span className="font-bold">{(candidate.scenario * 0.33).toFixed(2)}</span></p>
                  <div className="border-t border-slate-100 pt-1.5 mt-1.5">
                    <p>Raw CRI = <span className="font-bold">{rawCRI}</span></p>
                    <p>× MF ({candidate.mfFactor}) × Balance ({candidate.balanceFactor})</p>
                    <p className="text-indigo-600 font-bold mt-1">Final CRI = {cri}</p>
                  </div>
                </div>
              </div>

              {/* Session stats */}
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-600 mb-3">Session Stats</p>
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Tab Switches</span>
                    <span className={cn('font-bold', candidate.tabSwitches > 3 ? 'text-rose-600' : candidate.tabSwitches > 0 ? 'text-amber-600' : 'text-emerald-600')}>
                      {candidate.tabSwitches}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Time Taken</span>
                    <span className="font-bold text-slate-700">{candidate.timeMinutes} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span>MF Factor</span>
                    <span className={cn('font-bold', candidate.mfFactor < 0.9 ? 'text-rose-600' : 'text-emerald-600')}>
                      {candidate.mfFactor.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Balance Factor</span>
                    <span className={cn('font-bold', candidate.balanceFactor < 0.95 ? 'text-amber-600' : 'text-emerald-600')}>
                      {candidate.balanceFactor.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Flags */}
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-600 mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Integrity Flags
                </p>
                {candidate.flags.length === 0 ? (
                  <div className="flex items-center gap-2 text-xs text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" /> No flags detected
                  </div>
                ) : (
                  <ul className="space-y-1.5">
                    {candidate.flags.map((f, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-amber-700">
                        <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{f}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function CRITechnicalView() {
  return (
    <div>
      <div className="mb-4 flex items-start gap-2">
        <Info className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-sm font-bold text-slate-800">Technical Deep-Dive</p>
          <p className="text-xs text-slate-500">Click any row to expand the formula trace, session stats, and integrity flags.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200/60 shadow-sm bg-white overflow-hidden">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200/60 bg-slate-50/70">
              {['Candidate', 'MCQ (33%)', 'Coding (34%)', 'Scenario (33%)', 'MF Factor', 'Balance', 'CRI', 'Flags', ''].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TECH_CANDIDATES.map((c, i) => (
              <motion.tbody key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }} className="contents">
                <TechRow candidate={c} />
              </motion.tbody>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />CRI ≥ 75 — Hire Ready</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" />CRI 55–74 — Review</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" />CRI &lt; 55 — Not Suitable</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-400" />MF = Integrity multiplier (tab switches, timing)</span>
      </div>
    </div>
  );
}
