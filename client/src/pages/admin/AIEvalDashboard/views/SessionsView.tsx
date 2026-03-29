import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReactTable, getCoreRowModel, flexRender, createColumnHelper } from '@tanstack/react-table';
import {
  SemanticBadge, STATUS_CLS, EmptyState, SkeletonRows,
  Toolbar, TableShell, PaginationFooter, FilterSelect,
  rowVariants, containerVariants, TruncCell,
} from '../shared';
import { fetchSessions } from '../data';
import type { AiEvalSession } from '../types';
import { useEffect } from 'react';

const col = createColumnHelper<AiEvalSession>();
const PAGE_SIZE = 20;

const TYPE_CLS: Record<string, string> = {
  mcq:      'bg-blue-500/15   text-blue-600   border-blue-500/30',
  coding:   'bg-violet-500/15 text-violet-600 border-violet-500/30',
  scenario: 'bg-amber-500/15  text-amber-600  border-amber-500/30',
};

export function SessionsView({ onTotal }: { onTotal: (n: number) => void }) {
  const [data, setData]       = useState<AiEvalSession[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [search, setSearch]   = useState('');
  const [debSearch, setDeb]   = useState('');
  const [status, setStatus]   = useState('all');
  const [atype, setAtype]     = useState('all');

  useEffect(() => {
    const t = setTimeout(() => { setDeb(search); setPage(0); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async (p = page) => {
    setLoading(true); setError(null);
    try {
      const res = await fetchSessions(p, PAGE_SIZE, { status, assessment_type: atype, search: debSearch });
      setData(res.rows); setTotal(res.total);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, atype, debSearch]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (total > 0) onTotal(total); }, [total]); // eslint-disable-line

  const columns = [
    col.accessor('user_id', {
      header: 'User ID',
      cell: i => <span className="text-xs font-mono text-slate-400">{i.getValue().slice(0, 8)}…</span>,
    }),
    col.accessor('assessment_type', {
      header: 'Type',
      cell: i => <SemanticBadge value={i.getValue()} map={TYPE_CLS} />,
    }),
    col.accessor('status', {
      header: 'Status',
      cell: i => (
        <span className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${i.getValue() === 'active' ? 'bg-emerald-500 animate-pulse' : i.getValue() === 'completed' ? 'bg-blue-500' : 'bg-slate-300'}`} />
          <SemanticBadge value={i.getValue()} map={STATUS_CLS} />
        </span>
      ),
    }),
    col.accessor('skill', {
      header: 'Skill',
      cell: i => <span className="text-xs text-slate-500 capitalize">{i.getValue() ?? '—'}</span>,
    }),
    col.accessor('level', {
      header: 'Level',
      cell: i => <span className="text-xs text-slate-500 capitalize">{i.getValue() ?? '—'}</span>,
    }),
    col.accessor('tab_switches', {
      header: 'Tab Switches',
      cell: i => (
        <span className={`text-xs font-semibold ${i.getValue() > 3 ? 'text-rose-500' : i.getValue() > 0 ? 'text-amber-500' : 'text-slate-400'}`}>
          {i.getValue()}
        </span>
      ),
    }),
    col.accessor('started_at', {
      header: 'Started',
      cell: i => <span className="text-xs text-slate-400">{new Date(i.getValue()).toLocaleString()}</span>,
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
      <Toolbar search={search} onSearch={v => { setSearch(v); setPage(0); }} onRefresh={() => load()} loading={loading}>
        <FilterSelect value={status} onChange={v => { setStatus(v); setPage(0); }}
          options={['active','paused','completed','terminated']} allLabel="All Statuses" />
        <FilterSelect value={atype} onChange={v => { setAtype(v); setPage(0); }}
          options={['mcq','coding','scenario']} allLabel="All Types" />
      </Toolbar>

      <TableShell
        headers={['User ID', 'Type', 'Status', 'Skill', 'Level', 'Tab Switches', 'Started']}
        footer={
          <PaginationFooter
            page={page} pageCount={pageCount} total={total} pageSize={PAGE_SIZE} loading={loading}
            onFirst={() => setPage(0)} onPrev={() => setPage(p => Math.max(0, p - 1))}
            onNext={() => setPage(p => Math.min(pageCount - 1, p + 1))} onLast={() => setPage(pageCount - 1)}
          />
        }
      >
        {loading ? <tbody><SkeletonRows cols={7} /></tbody> : error ? (
          <tbody><tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-rose-500">{error}</td></tr></tbody>
        ) : data.length === 0 ? (
          <tbody><EmptyState label="assessment sessions" /></tbody>
        ) : (
          <AnimatePresence mode="wait">
            <motion.tbody key={`${page}-${status}-${atype}`} variants={containerVariants} initial="hidden" animate="visible">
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
