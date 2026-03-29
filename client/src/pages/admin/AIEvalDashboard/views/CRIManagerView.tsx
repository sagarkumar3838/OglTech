/**
 * CRI Manager View — replicates the reference image exactly:
 * Glass card, circular CRI gauge, Confidence + Integrity pills,
 * Dimension Breakdown horizontal bars.
 */
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { CheckCircle2, XCircle, Clock, Users, TrendingUp } from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Candidate {
  id: string;
  name: string;
  role: string;
  cri: number;
  confidence: number;
  integrity: number;
  dimensions: { label: string; score: number }[];
  status: 'hire' | 'review' | 'reject';
}

// ── Mock data (replace with Supabase fetch when ai_eval_results has rows) ─────

const MOCK_CANDIDATES: Candidate[] = [
  {
    id: '1', name: 'Arjun Sharma', role: 'OGL Frontend Developer', cri: 70,
    confidence: 36, integrity: 88, status: 'review',
    dimensions: [
      { label: 'Problem Solving', score: 80 },
      { label: 'Communication', score: 78 },
      { label: 'Learning Agility', score: 75 },
      { label: 'Attention to Detail', score: 72 },
      { label: 'Applied Execution', score: 70 },
      { label: 'AI Collaboration', score: 65 },
    ],
  },
  {
    id: '2', name: 'Priya Nair', role: 'OGL Backend Developer', cri: 85,
    confidence: 72, integrity: 94, status: 'hire',
    dimensions: [
      { label: 'Problem Solving', score: 90 },
      { label: 'Communication', score: 82 },
      { label: 'Learning Agility', score: 88 },
      { label: 'Attention to Detail', score: 85 },
      { label: 'Applied Execution', score: 83 },
      { label: 'AI Collaboration', score: 78 },
    ],
  },
  {
    id: '3', name: 'Rahul Verma', role: 'OGL DevOps Developer', cri: 42,
    confidence: 18, integrity: 61, status: 'reject',
    dimensions: [
      { label: 'Problem Solving', score: 45 },
      { label: 'Communication', score: 50 },
      { label: 'Learning Agility', score: 40 },
      { label: 'Attention to Detail', score: 38 },
      { label: 'Applied Execution', score: 44 },
      { label: 'AI Collaboration', score: 35 },
    ],
  },
];

// ── Circular gauge ────────────────────────────────────────────────────────────

function CircularGauge({ value, size = 160 }: { value: number; size?: number }) {
  const r = (size - 20) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  const color = value >= 75 ? '#3b82f6' : value >= 55 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[11px] font-semibold text-slate-500 text-center leading-tight">Career<br />Readiness<br />Index (CRI):</p>
        <motion.p className="text-4xl font-black text-slate-800 leading-none mt-1"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          {value}
        </motion.p>
      </div>
    </div>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_MAP = {
  hire:   { label: 'Hire',        cls: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  review: { label: 'Review',      cls: 'bg-amber-500/15   text-amber-700   border-amber-500/30',   icon: <Clock        className="w-3.5 h-3.5" /> },
  reject: { label: 'Not Suitable',cls: 'bg-rose-500/15    text-rose-700    border-rose-500/30',    icon: <XCircle      className="w-3.5 h-3.5" /> },
};

// ── CRI Card (matches reference image) ───────────────────────────────────────

function CRICard({ candidate }: { candidate: Candidate }) {
  const status = STATUS_MAP[candidate.status];
  const maxDim = Math.max(...candidate.dimensions.map(d => d.score));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl border border-slate-200/80 bg-white/70 backdrop-blur-md shadow-lg shadow-slate-200/60 p-6 overflow-hidden"
    >
      {/* Subtle glass sheen */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/60 to-slate-50/30 pointer-events-none rounded-2xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="font-bold text-slate-800 text-base">{candidate.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">{candidate.role}</p>
          </div>
          <span className={cn('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border', status.cls)}>
            {status.icon}{status.label}
          </span>
        </div>

        {/* Main content — gauge + breakdown */}
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Circular gauge */}
          <div className="shrink-0">
            <CircularGauge value={candidate.cri} size={150} />
          </div>

          {/* Right side */}
          <div className="flex-1 w-full">
            {/* Confidence + Integrity pills */}
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-sm">
                <span className="text-slate-600">Confidence:</span>
                <span className={cn('font-bold', candidate.confidence >= 60 ? 'text-blue-600' : candidate.confidence >= 40 ? 'text-amber-600' : 'text-rose-600')}>
                  {candidate.confidence}%
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-sm">
                <span className="text-slate-600">Assessment Integrity:</span>
                <span className={cn('font-bold', candidate.integrity >= 80 ? 'text-blue-600' : candidate.integrity >= 60 ? 'text-amber-600' : 'text-rose-600')}>
                  {candidate.integrity}%
                </span>
              </div>
            </div>

            {/* Dimension breakdown */}
            <p className="text-xs font-bold text-slate-700 mb-2.5">Dimension Breakdown</p>
            <div className="space-y-2">
              {candidate.dimensions.map((d, i) => (
                <div key={d.label} className="flex items-center gap-3">
                  <span className="text-xs text-slate-600 w-36 shrink-0">{d.label}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-blue-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${(d.score / maxDim) * 100}%` }}
                      transition={{ delay: 0.3 + i * 0.07, duration: 0.7, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-700 w-6 text-right">{d.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Manager decision buttons */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
          <button className="flex-1 py-2 rounded-lg bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approve Hire
          </button>
          <button className="flex-1 py-2 rounded-lg bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 transition-colors flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Schedule Review
          </button>
          <button className="flex-1 py-2 rounded-lg bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 transition-colors flex items-center justify-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" /> Reject
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Summary stats bar ─────────────────────────────────────────────────────────

function SummaryBar({ candidates }: { candidates: Candidate[] }) {
  const avg = Math.round(candidates.reduce((s, c) => s + c.cri, 0) / candidates.length);
  const hires = candidates.filter(c => c.status === 'hire').length;
  const reviews = candidates.filter(c => c.status === 'review').length;
  const rejects = candidates.filter(c => c.status === 'reject').length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {[
        { label: 'Candidates', value: candidates.length, icon: <Users className="w-4 h-4" />, cls: 'text-slate-700' },
        { label: 'Avg CRI', value: avg, icon: <TrendingUp className="w-4 h-4" />, cls: 'text-indigo-600' },
        { label: 'Hire Ready', value: hires, icon: <CheckCircle2 className="w-4 h-4" />, cls: 'text-emerald-600' },
        { label: 'Need Review', value: reviews, icon: <Clock className="w-4 h-4" />, cls: 'text-amber-600' },
      ].map((s, i) => (
        <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-4 flex items-center gap-3">
          <span className={s.cls}>{s.icon}</span>
          <div>
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={cn('text-xl font-black', s.cls)}>{s.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function CRIManagerView() {
  return (
    <div>
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-800">The Manager's View: Clear, Actionable Intelligence.</h2>
        <p className="text-xs text-slate-500 mt-0.5">Each card shows a candidate's CRI score with hire/review/reject decision controls.</p>
      </div>
      <SummaryBar candidates={MOCK_CANDIDATES} />
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {MOCK_CANDIDATES.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12 }}>
            <CRICard candidate={c} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
