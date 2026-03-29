import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
  type PaginationState,
} from '@tanstack/react-table';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../../lib/utils';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Skeleton } from '../../../components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../../components/ui/tooltip';
import {
  Search,
  Pencil,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
} from 'lucide-react';
import {
  fetchPracticeQuestions,
  deletePracticeQuestion,
  togglePracticeQuestionActive,
  fetchPracticeFilterOptions,
} from './data';
import type { PracticeQuestion } from './types';

// ── Badge helpers ─────────────────────────────────────────────────────────────

const LEVEL_VARIANT: Record<string, string> = {
  beginner:     'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  intermediate: 'bg-blue-500/15    text-blue-400    border-blue-500/30',
  advanced:     'bg-purple-500/15  text-purple-400  border-purple-500/30',
  expert:       'bg-rose-500/15    text-rose-400    border-rose-500/30',
};

const TYPE_VARIANT: Record<string, string> = {
  single:   'bg-cyan-500/15   text-cyan-400   border-cyan-500/30',
  multiple: 'bg-amber-500/15  text-amber-400  border-amber-500/30',
  coding:   'bg-violet-500/15 text-violet-400 border-violet-500/30',
};

const DIFF_VARIANT = (score: number) => {
  if (score <= 2) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  if (score <= 4) return 'bg-amber-500/15   text-amber-400   border-amber-500/30';
  return              'bg-rose-500/15    text-rose-400    border-rose-500/30';
};

function SemanticBadge({ value, map }: { value: string; map: Record<string, string> }) {
  const cls = map[value?.toLowerCase()] ?? 'bg-slate-500/15 text-slate-400 border-slate-500/30';
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize', cls)}>
      {value}
    </span>
  );
}

// ── Skeleton rows ─────────────────────────────────────────────────────────────

function SkeletonRows({ cols }: { cols: number }) {
  return (
    <>
      {Array.from({ length: 12 }).map((_, i) => (
        <tr key={i} className="border-b border-slate-200/60">
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} className="px-4 py-3">
              <Skeleton className="h-4 rounded-md bg-slate-100" style={{ width: `${60 + (j * 17) % 40}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// ── Row animation ─────────────────────────────────────────────────────────────

const rowVariants = {
  hidden:  { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.03 } },
};

// ── Column helper ─────────────────────────────────────────────────────────────

const col = createColumnHelper<PracticeQuestion>();

// ── Main component ────────────────────────────────────────────────────────────

const PAGE_SIZE = 20;

interface QuestionsTableProps {
  onTotalChange: (n: number) => void;
}

export function QuestionsTable({ onTotalChange }: QuestionsTableProps) {
  const [data, setData]           = useState<PracticeQuestion[]>([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [actionId, setActionId]   = useState<string | null>(null);

  // Filters
  const [search, setSearch]       = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [skillFilter, setSkill]   = useState('all');
  const [levelFilter, setLevel]   = useState('all');
  const [typeFilter, setType]     = useState('all');

  // Filter options
  const [skills, setSkills]       = useState<string[]>([]);
  const [levels, setLevels]       = useState<string[]>([]);
  const [types, setTypes]         = useState<string[]>([]);

  // Pagination
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setDebouncedSearch(search); setPagination(p => ({ ...p, pageIndex: 0 })); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  // Load filter options once
  useEffect(() => {
    fetchPracticeFilterOptions().then(({ skills, levels, types }) => {
      setSkills(skills);
      setLevels(levels);
      setTypes(types);
    });
  }, []);

  // Load data
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPracticeQuestions(pagination.pageIndex, pagination.pageSize, {
        skill: skillFilter, level: levelFilter, type: typeFilter, search: debouncedSearch,
      });
      setData(result.rows);
      setTotal(result.total);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [pagination.pageIndex, pagination.pageSize, skillFilter, levelFilter, typeFilter, debouncedSearch]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (total > 0) onTotalChange(total); }, [total]); // eslint-disable-line

  // Reset page on filter change
  const handleFilter = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPagination(p => ({ ...p, pageIndex: 0 }));
  };

  // Actions
  const handleDelete = async (id: string) => {
    if (!confirm('Delete this question? This cannot be undone.')) return;
    setActionId(id);
    try { await deletePracticeQuestion(id); await load(); }
    catch (e: any) { alert(e.message); }
    finally { setActionId(null); }
  };

  const handleToggle = async (id: string, current: boolean) => {
    setActionId(id);
    try { await togglePracticeQuestionActive(id, current); await load(); }
    catch (e: any) { alert(e.message); }
    finally { setActionId(null); }
  };

  // Columns
  const columns = useMemo(() => [
    col.accessor('question_text', {
      header: 'Question',
      cell: info => (
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="max-w-[400px] truncate text-sm text-slate-800 cursor-default">
                {info.getValue()}
              </p>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-sm text-xs bg-slate-900 text-slate-100 border-slate-700">
              {info.getValue()}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    }),
    col.accessor('skill', {
      header: 'Skill',
      cell: info => (
        <span className="text-xs font-mono text-slate-600 capitalize">{info.getValue()}</span>
      ),
    }),
    col.accessor('level', {
      header: 'Level',
      cell: info => <SemanticBadge value={info.getValue()} map={LEVEL_VARIANT} />,
    }),
    col.accessor('question_type', {
      header: 'Type',
      cell: info => <SemanticBadge value={info.getValue()} map={TYPE_VARIANT} />,
    }),
    col.accessor('difficulty_score', {
      header: 'Difficulty',
      cell: info => {
        const v = info.getValue();
        const cls = DIFF_VARIANT(v);
        return (
          <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border', cls)}>
            {v <= 2 ? 'Easy' : v <= 4 ? 'Medium' : 'Hard'} ({v})
          </span>
        );
      },
    }),
    col.accessor('points', {
      header: 'Pts',
      cell: info => (
        <span className="text-xs font-semibold text-amber-600">{info.getValue()}</span>
      ),
    }),
    col.accessor('is_active', {
      header: 'Status',
      cell: info => {
        const active = info.getValue();
        return (
          <span className={cn(
            'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border',
            active
              ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30'
              : 'bg-slate-100 text-slate-400 border-slate-200'
          )}>
            {active ? 'Active' : 'Inactive'}
          </span>
        );
      },
    }),
    col.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const { id, is_active } = row.original;
        const busy = actionId === id;
        return (
          <div className="flex items-center gap-1">
            <TooltipProvider delayDuration={200}>
              {/* Edit — placeholder, extend as needed */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-40"
                    disabled={busy}
                    onClick={() => alert(`Edit ${id} — wire up your edit modal here`)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="text-xs">Edit</TooltipContent>
              </Tooltip>

              {/* Toggle active */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-40"
                    disabled={busy}
                    onClick={() => handleToggle(id, is_active)}
                  >
                    {is_active
                      ? <ToggleRight className="w-3.5 h-3.5 text-emerald-500" />
                      : <ToggleLeft  className="w-3.5 h-3.5" />}
                  </button>
                </TooltipTrigger>
                <TooltipContent className="text-xs">{is_active ? 'Deactivate' : 'Activate'}</TooltipContent>
              </Tooltip>

              {/* Delete */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-40"
                    disabled={busy}
                    onClick={() => handleDelete(id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="text-xs">Delete</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        );
      },
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [actionId]);

  const table = useReactTable({
    data,
    columns,
    pageCount: Math.ceil(total / PAGE_SIZE),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const pageCount = table.getPageCount();

  return (
    <div className="flex flex-col h-full">

      {/* ── Toolbar ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            placeholder="Search question text…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm border-slate-200/60 bg-white shadow-sm focus-visible:ring-indigo-400/40"
          />
        </div>

        {/* Skill */}
        <Select value={skillFilter} onValueChange={handleFilter(setSkill)}>
          <SelectTrigger className="h-8 w-36 text-xs border-slate-200/60 shadow-sm">
            <SelectValue placeholder="Skill" />
          </SelectTrigger>
          <SelectContent className="max-h-56 text-xs">
            <SelectItem value="all">All Skills</SelectItem>
            {skills.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Level */}
        <Select value={levelFilter} onValueChange={handleFilter(setLevel)}>
          <SelectTrigger className="h-8 w-36 text-xs border-slate-200/60 shadow-sm">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent className="text-xs">
            <SelectItem value="all">All Levels</SelectItem>
            {levels.map(l => <SelectItem key={l} value={l} className="capitalize">{l}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Type */}
        <Select value={typeFilter} onValueChange={handleFilter(setType)}>
          <SelectTrigger className="h-8 w-32 text-xs border-slate-200/60 shadow-sm">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent className="text-xs">
            <SelectItem value="all">All Types</SelectItem>
            {types.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2.5 border-slate-200/60 shadow-sm text-slate-500 hover:text-slate-800"
          onClick={load}
          disabled={loading}
        >
          <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} />
        </Button>
      </div>

      {/* ── Table card ── */}
      <div className="flex-1 rounded-xl border border-slate-200/60 shadow-sm bg-white overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          <table className="w-full text-sm border-collapse">
            <thead>
              {table.getHeaderGroups().map(hg => (
                <tr key={hg.id} className="border-b border-slate-200/60 bg-slate-50/70">
                  {hg.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            {loading ? (
              <tbody><SkeletonRows cols={columns.length} /></tbody>
            ) : error ? (
              <tbody>
                <tr>
                  <td colSpan={columns.length} className="px-4 py-16 text-center text-sm text-rose-500">
                    {error}
                  </td>
                </tr>
              </tbody>
            ) : data.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={columns.length} className="px-4 py-16 text-center text-sm text-slate-400">
                    No questions match your filters.
                  </td>
                </tr>
              </tbody>
            ) : (
              <AnimatePresence mode="wait">
                <motion.tbody
                  key={`${pagination.pageIndex}-${skillFilter}-${levelFilter}-${typeFilter}-${debouncedSearch}`}
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {table.getRowModel().rows.map(row => (
                    <motion.tr
                      key={row.id}
                      variants={rowVariants}
                      className="border-b border-slate-200/60 hover:bg-slate-50/50 transition-colors"
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-4 py-2.5 align-middle">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </motion.tr>
                  ))}
                </motion.tbody>
              </AnimatePresence>
            )}
          </table>
        </div>

        {/* ── Pagination footer ── */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200/60 bg-slate-50/50 shrink-0">
          <p className="text-xs text-slate-500">
            {loading ? '…' : (
              <>
                <span className="font-medium text-slate-700">{total.toLocaleString()}</span> total ·
                page <span className="font-medium text-slate-700">{pagination.pageIndex + 1}</span> of{' '}
                <span className="font-medium text-slate-700">{pageCount || 1}</span>
              </>
            )}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage() || loading}
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage() || loading}
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage() || loading}
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => table.setPageIndex(pageCount - 1)}
              disabled={!table.getCanNextPage() || loading}
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
