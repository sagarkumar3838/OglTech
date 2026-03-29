import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../config/supabase';
import { useLambdaQuery } from '../hooks/useLambdaQuery';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Skeleton } from '../components/ui/skeleton';
import {
  Database,
  Search,
  Filter,
  BookOpen,
  CheckCircle2,
  Layers,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────────────

interface Question {
  id: string;
  skill: string;
  level: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
  question_type: string;
  difficulty_score: number;
  points: number;
  is_active: boolean;
  created_at: string;
}

// ── Data fetcher (gateway-style) ─────────────────────────────────────────────

async function lambdaGetAllQuestions(): Promise<Question[]> {
  const { data, error } = await supabase
    .from('practice_questions')
    .select(
      'id,skill,level,question_text,option_a,option_b,option_c,option_d,correct_answer,explanation,question_type,difficulty_score,points,is_active,created_at'
    )
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data as Question[]) ?? [];
}

// ── Animation variants ────────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const rowVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
  exit: { opacity: 0, x: -10, transition: { duration: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: 'easeOut' },
  }),
};

// ── Helpers ───────────────────────────────────────────────────────────────────

const LEVEL_COLORS: Record<string, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  intermediate: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  advanced: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  expert: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

const TYPE_COLORS: Record<string, string> = {
  single: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  multiple: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  coding: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
};

function levelBadge(level: string) {
  const cls = LEVEL_COLORS[level?.toLowerCase()] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {level}
    </span>
  );
}

function typeBadge(type: string) {
  const cls = TYPE_COLORS[type?.toLowerCase()] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {type}
    </span>
  );
}

const PAGE_SIZE = 15;

// ── Stat Card ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  index: number;
}

function StatCard({ icon, label, value, sub, index }: StatCardProps) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md p-5"
    >
      {/* subtle glow */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        <div className="p-2 rounded-lg bg-white/5 text-indigo-400">{icon}</div>
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function QuestionsDatabase() {
  const { data: questions, loading, error } = useLambdaQuery(lambdaGetAllQuestions);

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);

  // Derived filter options
  const skills = useMemo(
    () => ['all', ...Array.from(new Set((questions ?? []).map((q) => q.skill))).sort()],
    [questions]
  );
  const levels = useMemo(
    () => ['all', ...Array.from(new Set((questions ?? []).map((q) => q.level))).sort()],
    [questions]
  );
  const types = useMemo(
    () => ['all', ...Array.from(new Set((questions ?? []).map((q) => q.question_type))).sort()],
    [questions]
  );

  // Filtered rows
  const filtered = useMemo(() => {
    if (!questions) return [];
    return questions.filter((q) => {
      const matchSearch =
        !search ||
        q.question_text.toLowerCase().includes(search.toLowerCase()) ||
        q.skill.toLowerCase().includes(search.toLowerCase());
      const matchSkill = skillFilter === 'all' || q.skill === skillFilter;
      const matchLevel = levelFilter === 'all' || q.level === levelFilter;
      const matchType = typeFilter === 'all' || q.question_type === typeFilter;
      return matchSearch && matchSkill && matchLevel && matchType;
    });
  }, [questions, search, skillFilter, levelFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset page on filter change
  const handleFilter = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  // Stats
  const totalQ = questions?.length ?? 0;
  const uniqueSkills = new Set(questions?.map((q) => q.skill)).size;
  const avgPoints =
    totalQ > 0
      ? Math.round((questions ?? []).reduce((s, q) => s + (q.points ?? 0), 0) / totalQ)
      : 0;

  return (
    <div className="relative min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-indigo-500/20 border border-indigo-500/30">
              <Database className="w-5 h-5 text-indigo-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Questions Database</h1>
          </div>
          <p className="text-slate-400 text-sm ml-12">
            Browse and filter all practice questions from Supabase
          </p>
        </motion.div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard index={0} icon={<BookOpen className="w-4 h-4" />} label="Total Questions" value={loading ? '—' : totalQ.toLocaleString()} sub="active records" />
          <StatCard index={1} icon={<Layers className="w-4 h-4" />} label="Skills Covered" value={loading ? '—' : uniqueSkills} sub="unique topics" />
          <StatCard index={2} icon={<Filter className="w-4 h-4" />} label="Filtered Results" value={loading ? '—' : filtered.length.toLocaleString()} sub="matching query" />
          <StatCard index={3} icon={<TrendingUp className="w-4 h-4" />} label="Avg Points" value={loading ? '—' : avgPoints} sub="per question" />
        </div>

        {/* ── Filters ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md p-4 mb-6"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search questions or skills…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="pl-9 bg-slate-800/60 border-white/10 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500/50"
              />
            </div>
            <Select value={skillFilter} onValueChange={handleFilter(setSkillFilter)}>
              <SelectTrigger className="w-full sm:w-40 bg-slate-800/60 border-white/10 text-white">
                <SelectValue placeholder="Skill" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white max-h-60">
                {skills.map((s) => (
                  <SelectItem key={s} value={s} className="capitalize focus:bg-white/10">
                    {s === 'all' ? 'All Skills' : s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={levelFilter} onValueChange={handleFilter(setLevelFilter)}>
              <SelectTrigger className="w-full sm:w-40 bg-slate-800/60 border-white/10 text-white">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white">
                {levels.map((l) => (
                  <SelectItem key={l} value={l} className="capitalize focus:bg-white/10">
                    {l === 'all' ? 'All Levels' : l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={handleFilter(setTypeFilter)}>
              <SelectTrigger className="w-full sm:w-40 bg-slate-800/60 border-white/10 text-white">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-white/10 text-white">
                {types.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize focus:bg-white/10">
                    {t === 'all' ? 'All Types' : t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* ── Table ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md overflow-hidden"
        >
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="text-slate-400 font-semibold w-[38%]">Question</TableHead>
                <TableHead className="text-slate-400 font-semibold">Skill</TableHead>
                <TableHead className="text-slate-400 font-semibold">Level</TableHead>
                <TableHead className="text-slate-400 font-semibold">Type</TableHead>
                <TableHead className="text-slate-400 font-semibold text-center">Answer</TableHead>
                <TableHead className="text-slate-400 font-semibold text-center">Pts</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {/* Loading skeletons */}
              {loading && Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-full bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-8 mx-auto bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-8 mx-auto bg-white/5" /></TableCell>
                </TableRow>
              ))}

              {/* Error */}
              {error && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-16 text-rose-400">
                    Failed to load: {error}
                  </TableCell>
                </TableRow>
              )}

              {/* Empty */}
              {!loading && !error && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-16 text-slate-500">
                    No questions match your filters.
                  </TableCell>
                </TableRow>
              )}

              {/* Data rows with staggerChildren */}
              {!loading && !error && (
                <AnimatePresence mode="wait">
                  <motion.tbody
                    key={`${skillFilter}-${levelFilter}-${typeFilter}-${search}-${page}`}
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="contents"
                  >
                    {paginated.map((q) => (
                      <motion.tr
                        key={q.id}
                        variants={rowVariants}
                        className="border-white/5 hover:bg-white/[0.03] transition-colors cursor-default"
                      >
                        <TableCell className="py-3 pr-4">
                          <p className="text-sm text-slate-200 line-clamp-2 leading-snug">
                            {q.question_text}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-mono text-slate-300 capitalize">{q.skill}</span>
                        </TableCell>
                        <TableCell>{levelBadge(q.level)}</TableCell>
                        <TableCell>{typeBadge(q.question_type)}</TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                            {q.correct_answer}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="text-xs text-amber-400 font-semibold">{q.points}</span>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </motion.tbody>
                </AnimatePresence>
              )}
            </TableBody>
          </Table>

          {/* ── Pagination ── */}
          {!loading && filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-white/10">
              <p className="text-xs text-slate-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of{' '}
                {filtered.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-slate-400 min-w-[80px] text-center">
                  Page {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Footer note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-xs text-slate-600 mt-6 flex items-center justify-center gap-1.5"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Live data from Supabase · practice_questions table · AWS-ready gateway layer
        </motion.p>
      </div>
    </div>
  );
}
