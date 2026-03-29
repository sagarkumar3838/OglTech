import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../../lib/utils';
import { Skeleton } from '../../../components/ui/skeleton';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../../components/ui/select';
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '../../../components/ui/tooltip';
import { Search, RefreshCw, Inbox, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

// ── Semantic badge ────────────────────────────────────────────────────────────

export const DIFF_CLS: Record<string, string> = {
  easy:         'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  beginner:     'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  medium:       'bg-amber-500/15   text-amber-600   border-amber-500/30',
  intermediate: 'bg-amber-500/15   text-amber-600   border-amber-500/30',
  hard:         'bg-rose-500/15    text-rose-600    border-rose-500/30',
  advanced:     'bg-rose-500/15    text-rose-600    border-rose-500/30',
};

export const STATUS_CLS: Record<string, string> = {
  active:     'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  completed:  'bg-blue-500/15    text-blue-600    border-blue-500/30',
  paused:     'bg-amber-500/15   text-amber-600   border-amber-500/30',
  terminated: 'bg-rose-500/15    text-rose-600    border-rose-500/30',
  pending:    'bg-slate-100      text-slate-500   border-slate-200',
  processing: 'bg-violet-500/15  text-violet-600  border-violet-500/30',
  failed:     'bg-rose-500/15    text-rose-600    border-rose-500/30',
};

export const SEVERITY_CLS: Record<string, string> = {
  low:      'bg-slate-100     text-slate-500  border-slate-200',
  medium:   'bg-amber-500/15  text-amber-600  border-amber-500/30',
  high:     'bg-orange-500/15 text-orange-600 border-orange-500/30',
  critical: 'bg-rose-500/15   text-rose-600   border-rose-500/30',
};

export function SemanticBadge({
  value, map, fallback = 'bg-slate-100 text-slate-500 border-slate-200',
}: { value: string; map: Record<string, string>; fallback?: string }) {
  const cls = map[value?.toLowerCase()] ?? fallback;
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize',
      cls,
    )}>
      {value}
    </span>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

export function EmptyState({
  label, onSeed, seedLabel, seeding,
}: { label: string; onSeed?: () => void; seedLabel?: string; seeding?: boolean }) {
  return (
    <tr>
      <td colSpan={99}>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="p-4 rounded-full bg-slate-100">
            <Inbox className="w-8 h-8 text-slate-300" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-slate-600">No {label} yet</p>
            <p className="text-xs text-slate-400 mt-1">
              {onSeed ? 'Seed sample data to preview the UI.' : 'Data will appear here once records are created.'}
            </p>
          </div>
          {onSeed && (
            <Button
              size="sm"
              variant="outline"
              onClick={onSeed}
              disabled={seeding}
              className="border-indigo-200 text-indigo-600 hover:bg-indigo-50"
            >
              {seeding ? (
                <><RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />Seeding…</>
              ) : (
                seedLabel ?? 'Seed sample data'
              )}
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ── Skeleton rows ─────────────────────────────────────────────────────────────

export function SkeletonRows({ cols, rows = 10 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-slate-200/60">
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} className="px-4 py-3">
              <Skeleton className="h-4 rounded bg-slate-100" style={{ width: `${55 + (j * 19) % 40}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// ── Row animation ─────────────────────────────────────────────────────────────

export const rowVariants = {
  hidden:  { opacity: 0, y: 5 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.18 } },
};
export const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.025 } },
};

// ── Toolbar ───────────────────────────────────────────────────────────────────

interface FilterSelectProps {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  allLabel: string;
  width?: string;
}

export function FilterSelect({ value, onChange, options, allLabel, width = 'w-36' }: FilterSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={cn('h-8 text-xs border-slate-200/60 shadow-sm', width)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="text-xs max-h-56">
        <SelectItem value="all">{allLabel}</SelectItem>
        {options.map(o => (
          <SelectItem key={o} value={o} className="capitalize">{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface ToolbarProps {
  search: string;
  onSearch: (v: string) => void;
  onRefresh: () => void;
  loading: boolean;
  children?: React.ReactNode;
}

export function Toolbar({ search, onSearch, onRefresh, loading, children }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <Input
          placeholder="Search…"
          value={search}
          onChange={e => onSearch(e.target.value)}
          className="pl-8 h-8 text-sm border-slate-200/60 bg-white shadow-sm focus-visible:ring-indigo-400/40"
        />
      </div>
      {children}
      <Button
        variant="outline" size="sm"
        className="h-8 px-2.5 border-slate-200/60 shadow-sm text-slate-500 hover:text-slate-800"
        onClick={onRefresh} disabled={loading}
      >
        <RefreshCw className={cn('w-3.5 h-3.5', loading && 'animate-spin')} />
      </Button>
    </div>
  );
}

// ── Table shell ───────────────────────────────────────────────────────────────

interface TableShellProps {
  headers: string[];
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function TableShell({ headers, children, footer }: TableShellProps) {
  return (
    <div className="flex-1 rounded-xl border border-slate-200/60 shadow-sm bg-white overflow-hidden flex flex-col">
      <div className="overflow-auto flex-1">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200/60 bg-slate-50/70">
              {headers.map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          {children}
        </table>
      </div>
      {footer && (
        <div className="border-t border-slate-200/60 bg-slate-50/50 shrink-0">
          {footer}
        </div>
      )}
    </div>
  );
}

// ── Pagination footer ─────────────────────────────────────────────────────────

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  loading: boolean;
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
}

export function PaginationFooter({
  page, pageCount, total, pageSize, loading,
  onFirst, onPrev, onNext, onLast,
}: PaginationProps) {
  const from = page * pageSize + 1;
  const to   = Math.min((page + 1) * pageSize, total);
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <p className="text-xs text-slate-500">
        {loading ? '…' : (
          <>{from}–{to} of <span className="font-medium text-slate-700">{total.toLocaleString()}</span></>
        )}
      </p>
      <div className="flex items-center gap-1">
        {[
          { icon: <ChevronsLeft className="w-3.5 h-3.5" />, fn: onFirst,  disabled: page === 0 },
          { icon: <ChevronLeft  className="w-3.5 h-3.5" />, fn: onPrev,   disabled: page === 0 },
          { icon: <ChevronRight className="w-3.5 h-3.5" />, fn: onNext,   disabled: page >= pageCount - 1 },
          { icon: <ChevronsRight className="w-3.5 h-3.5" />, fn: onLast,  disabled: page >= pageCount - 1 },
        ].map(({ icon, fn, disabled }, i) => (
          <button key={i} onClick={fn} disabled={disabled || loading}
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            {icon}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Action buttons ────────────────────────────────────────────────────────────

interface ActionBtnProps {
  onEdit?: () => void;
  onDelete?: () => void;
  onToggle?: () => void;
  isActive?: boolean;
  busy?: boolean;
}

export function ActionButtons({ onEdit, onDelete, onToggle, isActive, busy }: ActionBtnProps) {
  return (
    <div className="flex items-center gap-1">
      <TooltipProvider delayDuration={200}>
        {onEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button disabled={busy} onClick={onEdit}
                className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-40">
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">Edit</TooltipContent>
          </Tooltip>
        )}
        {onToggle && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button disabled={busy} onClick={onToggle}
                className="p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors disabled:opacity-40">
                {isActive
                  ? <ToggleRight className="w-3.5 h-3.5 text-emerald-500" />
                  : <ToggleLeft  className="w-3.5 h-3.5" />}
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">{isActive ? 'Deactivate' : 'Activate'}</TooltipContent>
          </Tooltip>
        )}
        {onDelete && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button disabled={busy} onClick={onDelete}
                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-40">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="text-xs">Delete</TooltipContent>
          </Tooltip>
        )}
      </TooltipProvider>
    </div>
  );
}

// ── Truncated cell with tooltip ───────────────────────────────────────────────

export function TruncCell({ value, maxW = 'max-w-[380px]' }: { value: string; maxW?: string }) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <p className={cn(maxW, 'truncate text-sm text-slate-700 cursor-default')}>{value}</p>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-sm text-xs bg-slate-900 text-slate-100 border-slate-700">
          {value}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// ── useTableState hook ────────────────────────────────────────────────────────

import { useState, useEffect, useCallback, useRef } from 'react';

export function useTableState<T>(
  fetcher: (page: number, size: number) => Promise<{ rows: T[]; total: number }>,
  pageSize = 20,
  deps: any[] = [],
) {
  const [rows, setRows]       = useState<T[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const mounted = useRef(true);

  const load = useCallback(async (p = page) => {
    setLoading(true); setError(null);
    try {
      const result = await fetcher(p, pageSize);
      if (mounted.current) { setRows(result.rows); setTotal(result.total); }
    } catch (e: any) {
      if (mounted.current) setError(e.message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, ...deps]);

  useEffect(() => { mounted.current = true; load(); return () => { mounted.current = false; }; }, [load]);

  const goTo = (p: number) => { setPage(p); };
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return { rows, total, page, pageCount, loading, error, seeding, setSeeding, load, goTo, pageSize };
}
