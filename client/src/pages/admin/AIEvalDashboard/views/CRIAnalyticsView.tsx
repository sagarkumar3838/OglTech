import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../../../lib/utils';
import { Skeleton } from '../../../../components/ui/skeleton';
import {
  BarChart2, BookOpen, Users, Zap, CheckCircle2,
  TrendingUp, Database, AlertTriangle, Clock, Settings,
  Activity, Code2, FileText,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { fetchCRIAnalytics, type CRIAnalytics } from './CRIAnalyticsData';

// ── Palette ───────────────────────────────────────────────────────────────────

const SKILL_COLORS = [
  '#6366f1','#3b82f6','#8b5cf6','#06b6d4','#10b981',
  '#f59e0b','#ef4444','#ec4899','#14b8a6','#f97316',
  '#84cc16','#a855f7','#0ea5e9','#22c55e','#eab308',
];

const LEVEL_COLORS: Record<string, string> = {
  beginner:     '#10b981',
  intermediate: '#3b82f6',
  advanced:     '#8b5cf6',
};

const EXP_COLORS: Record<string, string> = {
  'Fresher':    '#10b981',
  'Entry-Level':'#06b6d4',
  'Mid-Level':  '#3b82f6',
  'Senior':     '#8b5cf6',
};

// ── Stat card ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string; value: string | number; sub?: string;
  icon: React.ReactNode; color: string; delay?: number;
  empty?: boolean;
}

function StatCard({ label, value, sub, icon, color, delay = 0, empty }: StatCardProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5 flex items-start gap-4">
      <div className={cn('p-2.5 rounded-lg shrink-0', color)}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium">{label}</p>
        {empty
          ? <p className="text-lg font-bold text-slate-300 mt-0.5">—</p>
          : <p className="text-2xl font-black text-slate-800 mt-0.5 leading-none">{value}</p>}
        {sub && <p className="text-[11px] text-slate-400 mt-1">{sub}</p>}
        {empty && <p className="text-[10px] text-amber-500 mt-1">Awaiting data</p>}
      </div>
    </motion.div>
  );
}

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ title, icon, children, delay = 0 }:
  { title: string; icon: React.ReactNode; children: React.ReactNode; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className="bg-white rounded-xl border border-slate-200/60 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-4">
        <span className="text-indigo-500">{icon}</span>{title}
      </h3>
      {children}
    </motion.div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-40 gap-3">
      <div className="p-3 rounded-full bg-slate-50 border border-slate-100">
        <Clock className="w-6 h-6 text-slate-300" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-400">{label}</p>
        <p className="text-xs text-slate-300 mt-0.5">Data will appear here once assessments are run</p>
      </div>
    </div>
  );
}

// ── CRI Formula card ──────────────────────────────────────────────────────────

function FormulaCard({ config }: { config: CRIAnalytics['scoringConfig'] }) {
  const mf  = config?.mf_factor ?? 0.33;
  const bal = config?.balance_factor ?? 0.34;
  const cw  = config?.composite_weight ?? 0.33;

  const weights = [
    { label: 'MCQ',      value: mf,  color: 'bg-blue-500',   pct: Math.round(mf * 100) },
    { label: 'Coding',   value: bal, color: 'bg-violet-500', pct: Math.round(bal * 100) },
    { label: 'Scenario', value: cw,  color: 'bg-amber-500',  pct: Math.round(cw * 100) },
  ];

  return (
    <div className="space-y-3">
      <div className="bg-slate-950 rounded-lg px-4 py-3 font-mono text-xs text-slate-300">
        <span className="text-emerald-400">CRI</span>
        {' = (MCQ×'}
        <span className="text-blue-400">{mf}</span>
        {' + Coding×'}
        <span className="text-violet-400">{bal}</span>
        {' + Scenario×'}
        <span className="text-amber-400">{cw}</span>
        {') × MF × Balance'}
      </div>
      <div className="space-y-2">
        {weights.map(w => (
          <div key={w.label} className="flex items-center gap-3">
            <span className="text-xs text-slate-500 w-16">{w.label}</span>
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div className={cn('h-full rounded-full', w.color)}
                initial={{ width: 0 }} animate={{ width: `${w.pct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }} />
            </div>
            <span className="text-xs font-bold text-slate-600 w-8 text-right">{w.pct}%</span>
          </div>
        ))}
      </div>
      {config?.description && (
        <p className="text-[11px] text-slate-400 italic">{config.description}</p>
      )}
    </div>
  );
}

// ── Skill bar chart ───────────────────────────────────────────────────────────

function SkillBarChart({ data }: { data: CRIAnalytics['skillStats'] }) {
  const chartData = data.slice(0, 12).map((s, i) => ({
    skill: s.skill.length > 10 ? s.skill.slice(0, 10) + '…' : s.skill,
    fullSkill: s.skill,
    count: s.count,
    fill: SKILL_COLORS[i % SKILL_COLORS.length],
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="skill" tick={{ fontSize: 10, fill: '#94a3b8' }}
          angle={-35} textAnchor="end" interval={0} />
        <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
          formatter={(v, _, p) => [v, p.payload.fullSkill]}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Level pie chart ───────────────────────────────────────────────────────────

function LevelPieChart({ data }: { data: CRIAnalytics['levelStats'] }) {
  const chartData = data.map(d => ({
    name: d.level,
    value: d.count,
    fill: LEVEL_COLORS[d.level] ?? '#94a3b8',
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
          paddingAngle={3} dataKey="value">
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
        <Legend iconType="circle" iconSize={8}
          formatter={v => <span style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize' }}>{v}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ── Monthly area chart ────────────────────────────────────────────────────────

function MonthlyChart({ data }: { data: CRIAnalytics['monthStats'] }) {
  if (data.length === 0) return <EmptyChart label="No monthly data yet" />;
  const chartData = data.map(d => ({
    month: d.month.slice(5), // "03" from "2026-03"
    questions: d.count,
  }));
  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="qGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
        <Area type="monotone" dataKey="questions" stroke="#6366f1" strokeWidth={2}
          fill="url(#qGrad)" dot={{ r: 4, fill: '#6366f1' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ── Careers grid ──────────────────────────────────────────────────────────────

function CareersGrid({ careers }: { careers: CRIAnalytics['careers'] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {careers.map((c, i) => (
        <motion.div key={c.name} initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
          className="rounded-lg border border-slate-100 bg-slate-50 p-3">
          <p className="text-xs font-semibold text-slate-700 leading-tight">{c.name}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[10px] px-1.5 py-0.5 rounded border font-medium"
              style={{ background: (EXP_COLORS[c.level] ?? '#94a3b8') + '20',
                       color: EXP_COLORS[c.level] ?? '#94a3b8',
                       borderColor: (EXP_COLORS[c.level] ?? '#94a3b8') + '40' }}>
              {c.level}
            </span>
            <span className="text-[10px] text-slate-400">{c.skillCount} skills</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ── Question type donut ───────────────────────────────────────────────────────

function TypeDonut({ data }: { data: CRIAnalytics['typeStats'] }) {
  const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444'];
  const chartData = data.map((d, i) => ({ name: d.type, value: d.count, fill: colors[i] ?? '#94a3b8' }));
  return (
    <ResponsiveContainer width="100%" height={180}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
          paddingAngle={4} dataKey="value">
          {chartData.map((e, i) => <Cell key={i} fill={e.fill} />)}
        </Pie>
        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
        <Legend iconType="circle" iconSize={8}
          formatter={v => <span style={{ fontSize: 11, color: '#64748b', textTransform: 'capitalize' }}>{v}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
}

// ── Skeleton loader ───────────────────────────────────────────────────────────

function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl bg-slate-100" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-64 rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function CRIAnalyticsView() {
  const [data, setData] = useState<CRIAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCRIAnalytics()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSkeleton />;
  if (error) return (
    <div className="flex items-center justify-center h-64 text-rose-500 text-sm">{error}</div>
  );
  if (!data) return null;

  const hasAssessmentData = data.totalResults > 0;

  return (
    <div className="space-y-5 pb-8">

      {/* ── Row 1: KPI cards ── */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Question Bank — Live Data
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Questions" value={data.totalQuestions.toLocaleString()}
            sub="practice_questions table"
            icon={<BookOpen className="w-4 h-4 text-indigo-500" />}
            color="bg-indigo-50" delay={0} />
          <StatCard label="Active Questions" value={data.activeQuestions.toLocaleString()}
            sub={`${Math.round(data.activeQuestions / data.totalQuestions * 100)}% of total`}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            color="bg-emerald-50" delay={0.05} />
          <StatCard label="Skills Covered" value={data.skillStats.length}
            sub="unique skill categories"
            icon={<Database className="w-4 h-4 text-blue-500" />}
            color="bg-blue-50" delay={0.1} />
          <StatCard label="Avg Points/Q" value={data.avgPoints}
            sub="per question"
            icon={<TrendingUp className="w-4 h-4 text-amber-500" />}
            color="bg-amber-50" delay={0.15} />
        </div>
      </div>

      {/* ── Row 2: Assessment KPIs (empty state ready) ── */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Assessment Engine — {hasAssessmentData ? 'Live Data' : 'Awaiting Data'}
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Sessions" value={data.totalSessions}
            sub="ai_eval_assessment_sessions"
            icon={<Activity className="w-4 h-4 text-violet-500" />}
            color="bg-violet-50" delay={0.2} empty={data.totalSessions === 0} />
          <StatCard label="Completed Evals" value={data.totalResults}
            sub="ai_eval_results"
            icon={<BarChart2 className="w-4 h-4 text-blue-500" />}
            color="bg-blue-50" delay={0.25} empty={data.totalResults === 0} />
          <StatCard label="Avg CRI Score"
            value={data.avgCriScore !== null ? data.avgCriScore : '—'}
            sub="across all evaluations"
            icon={<Zap className="w-4 h-4 text-indigo-500" />}
            color="bg-indigo-50" delay={0.3} empty={data.avgCriScore === null} />
          <StatCard label="Integrity Flags" value={data.totalWarnings}
            sub="ai_eval_warnings"
            icon={<AlertTriangle className="w-4 h-4 text-rose-500" />}
            color="bg-rose-50" delay={0.35} empty={data.totalWarnings === 0} />
        </div>
      </div>

      {/* ── Row 3: Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Skill distribution — full width on mobile, 2/3 on desktop */}
        <div className="lg:col-span-2">
          <Section title="Top Skills by Question Count" icon={<BookOpen className="w-4 h-4" />} delay={0.4}>
            <SkillBarChart data={data.skillStats} />
          </Section>
        </div>

        {/* Level distribution */}
        <Section title="Level Distribution" icon={<Users className="w-4 h-4" />} delay={0.45}>
          <LevelPieChart data={data.levelStats} />
          <div className="mt-3 space-y-1.5">
            {data.levelStats.map(l => (
              <div key={l.level} className="flex items-center justify-between text-xs">
                <span className="capitalize text-slate-600">{l.level}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full"
                      style={{ width: `${Math.round(l.count / data.totalQuestions * 100)}%`,
                               background: LEVEL_COLORS[l.level] ?? '#94a3b8' }} />
                  </div>
                  <span className="font-semibold text-slate-700 w-10 text-right">
                    {l.count.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* ── Row 4: Monthly + Type + CRI Formula ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        <Section title="Questions Added Over Time" icon={<TrendingUp className="w-4 h-4" />} delay={0.5}>
          <MonthlyChart data={data.monthStats} />
        </Section>

        <Section title="Question Type Split" icon={<Code2 className="w-4 h-4" />} delay={0.55}>
          <TypeDonut data={data.typeStats} />
          <div className="mt-2 space-y-1">
            {data.typeStats.map(t => (
              <div key={t.type} className="flex justify-between text-xs">
                <span className="capitalize text-slate-600">{t.type}</span>
                <span className="font-semibold text-slate-700">{t.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="CRI Scoring Formula (Live Config)" icon={<Settings className="w-4 h-4" />} delay={0.6}>
          <FormulaCard config={data.scoringConfig} />
        </Section>
      </div>

      {/* ── Row 5: CRI Assessment charts (empty state) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <Section title="CRI Score Distribution" icon={<BarChart2 className="w-4 h-4" />} delay={0.65}>
          {hasAssessmentData
            ? <p className="text-xs text-slate-400">Chart renders when results exist</p>
            : <EmptyChart label="No CRI results yet" />}
        </Section>

        <Section title="Session Completion Rate" icon={<Activity className="w-4 h-4" />} delay={0.7}>
          {hasAssessmentData
            ? <p className="text-xs text-slate-400">Chart renders when sessions exist</p>
            : <EmptyChart label="No sessions yet" />}
        </Section>
      </div>

      {/* ── Row 6: Careers ── */}
      <Section title={`Career Paths (${data.careers.length} roles)`}
        icon={<FileText className="w-4 h-4" />} delay={0.75}>
        <CareersGrid careers={data.careers} />
      </Section>

    </div>
  );
}
