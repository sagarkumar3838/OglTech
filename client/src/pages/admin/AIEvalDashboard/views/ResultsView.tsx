import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReactTable, getCoreRowModel, flexRender, createColumnHelper } from '@tanstack/react-table';
import {
  SemanticBadge, STATUS_CLS, EmptyState, SkeletonRows,
  Toolbar, TableShell, PaginationFooter, FilterSelect,
  rowVariants, containerVariants,
} from '../shared';
import { fetchResults } from '../data';
import type { AiEvalResult } from '../types';

const col = createColumnHelper<AiEvalResult>();
const PAGE_SIZE = 20;

function ScoreCell({ value }: { value: number | null }) {
  if (value === null) return <span className="text-xs text-slate-300">—</span>;
  const color = value >= 80 ? 'text-emerald-600' : value >= 50 ? 'text-amber-600' : 'text-rose-500';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full ${value >= 80 ? 'bg-emerald-500' : value >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
          style={{ width: `${value}%` }} />
      </div>
      <span className={`text-xs font-semibold ${color}`}>{value}</span>
    </div>
  );
}

const COMPLETION_CLS: Record<string, string> = {
  completed: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  partial:   'bg-amber-500/15   text-amber-600   border-amber-500/30',
  abandoned: 'bg-rose-500/15    text-rose-600    border-rose-500/30',
};

export function ResultsView({ onTotal }: { onTotal: (n: number) => void }) {
  const [data, setData]       = useState<AiEvalResult[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [atype, setAtype]     = useState('all');
  const [completion, setCompletion] = useState('all');

  const load = useCallback(async (p = page) => {
    setLoading(true); setError(null);
    try {
      const res = await fetchResults(p, PAGE_SIZE, { assessment_type: atype, completion_status: completion });
      setData(res.rows); setTotal(res.total);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, atype, completion]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (total > 0) onTotal(total); }, [total]); // eslint-disable-line

  const columns = [
    col.accessor('user_id', {
      header: 'User',
      cell: i => <span className="text-xs font-mono text-slate-400">{i.getValue().slice(0, 8)}…</span>,
    }),
    col.accessor('assessment_type', {
      header: 'Type',
      cell: i => <span className="text-xs capitalize text-slate-600">{i.getValue()}</span>,
    }),
    col.accessor('total_score', {
      header: 'Total',
      cell: i => <ScoreCell value={i.getValue()} />,
    }),
    col.accessor('cri_score', {
      header: 'CRI Score',
      cell: i => {
        const v = i.getValue();
        return v !== null
          ? <span className="text-xs font-bold text-indigo-600">{Number(v).toFixed(2)}</span>
          : <span className="text-xs text-slate-300">—</span>;
      },
    }),
    col.accessor('mcq_score', {
      header: 'MCQ',
      cell: i => <ScoreCell value={i.getValue()} />,
    }),
    col.accessor('coding_score', {
      header: 'Coding',
      cell: i => <ScoreCell value={i.getValue()} />,
    }),
    col.accessor('scenario_score', {
      header: 'Scenario',
      cell: i => <ScoreCell value={i.getValue()} />,
    }),
    col.accessor('completion_status', {
      header: 'Status',
      cell: i => <SemanticBadge value={i.getValue()} map={COMPLETION_CLS} />,
    }),
    col.accessor('created_at', {
      header: 'Date',
      cell: i => <span className="text-xs text-slate-400">{new Date(i.getValue()).toLocaleDateString()}</span>,
    }),
  ];

  const table = useReactTable({
    data, columns,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    state: { pagination: { pageIndex: page, pageSize: PAGE_SIZE } },
    onPaginationChange: u => {
      const next = typeof u === 'function' ? u({ pageIndex: page, pageSize: PAGE_SIZE }) : u;
      setPage(next.pageIndex);
    },
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  const pageCount = table.getPageCount();

  return (
    <div className="flex flex-col h-full">
      <Toolbar search="" onSearch={() => {}} onRefresh={() => load()} loading={loading}>
        <FilterSelect value={atype} onChange={v => { setAtype(v); setPage(0); }}
          options={['mcq','coding','scenario']} allLabel="All Types" />
        <FilterSelect value={completion} onChange={v => { setCompletion(v); setPage(0); }}
          options={['completed','partial','abandoned']} allLabel="All Statuses" />
      </Toolbar>

      <TableShell
        headers={['User', 'Type', 'Total', 'CRI Score', 'MCQ', 'Coding', 'Scenario', 'Status', 'Date']}
        footer={
          <PaginationFooter
            page={page} pageCount={pageCount} total={total} pageSize={PAGE_SIZE} loading={loading}
            onFirst={() => setPage(0)} onPrev={() => setPage(p => Math.max(0, p - 1))}
            onNext={() => setPage(p => Math.min(pageCount - 1, p + 1))} onLast={() => setPage(pageCount - 1)}
          />
        }
      >
        {loading ? <tbody><SkeletonRows cols={9} /></tbody> : error ? (
          <tbody><tr><td colSpan={9} className="px-4 py-12 text-center text-sm text-rose-500">{error}</td></tr></tbody>
        ) : data.length === 0 ? (
          <tbody><EmptyState label="results" /></tbody>
        ) : (
          <AnimatePresence mode="wait">
            <motion.tbody key={`${page}-${atype}-${completion}`} variants={containerVariants} initial="hidden" animate="visible">
              {table.getRowModel().rows.map(row => (
                <motion.tr key={row.id} variants={rowVariants} className="border-b border-slate-200/60 hover:bg-slate-50/50 transition-colors">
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
      </TableShell>
    </div>
  );
}
