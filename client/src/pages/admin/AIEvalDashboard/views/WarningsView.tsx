import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReactTable, getCoreRowModel, flexRender, createColumnHelper } from '@tanstack/react-table';
import {
  SemanticBadge, SEVERITY_CLS, EmptyState, SkeletonRows,
  Toolbar, TableShell, PaginationFooter, FilterSelect,
  rowVariants, containerVariants, TruncCell,
} from '../shared';
import { fetchWarnings } from '../data';
import type { AiEvalWarning } from '../types';
import { ShieldAlert } from 'lucide-react';

const col = createColumnHelper<AiEvalWarning>();
const PAGE_SIZE = 20;

export function WarningsView({ onTotal }: { onTotal: (n: number) => void }) {
  const [data, setData]       = useState<AiEvalWarning[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [severity, setSeverity] = useState('all');
  const [resolved, setResolved] = useState('all');

  const load = useCallback(async (p = page) => {
    setLoading(true); setError(null);
    try {
      const res = await fetchWarnings(p, PAGE_SIZE, { severity, resolved });
      setData(res.rows); setTotal(res.total);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, severity, resolved]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (total > 0) onTotal(total); }, [total]); // eslint-disable-line

  const columns = [
    col.accessor('user_id', {
      header: 'User',
      cell: i => <span className="text-xs font-mono text-slate-400">{i.getValue().slice(0, 8)}…</span>,
    }),
    col.accessor('violation_type', {
      header: 'Violation',
      cell: i => <span className="text-xs font-medium text-slate-700">{i.getValue()}</span>,
    }),
    col.accessor('severity', {
      header: 'Severity',
      cell: i => (
        <span className="flex items-center gap-1.5">
          <ShieldAlert className={`w-3.5 h-3.5 ${i.getValue() === 'critical' ? 'text-rose-500' : i.getValue() === 'high' ? 'text-orange-500' : 'text-slate-400'}`} />
          <SemanticBadge value={i.getValue()} map={SEVERITY_CLS} />
        </span>
      ),
    }),
    col.accessor('description', {
      header: 'Description',
      cell: i => i.getValue() ? <TruncCell value={i.getValue()!} maxW="max-w-[300px]" /> : <span className="text-xs text-slate-300">—</span>,
    }),
    col.accessor('resolved', {
      header: 'Resolved',
      cell: i => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${i.getValue() ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' : 'bg-rose-500/15 text-rose-600 border-rose-500/30'}`}>
          {i.getValue() ? 'Yes' : 'No'}
        </span>
      ),
    }),
    col.accessor('created_at', {
      header: 'Date',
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
      <Toolbar search="" onSearch={() => {}} onRefresh={() => load()} loading={loading}>
        <FilterSelect value={severity} onChange={v => { setSeverity(v); setPage(0); }}
          options={['low','medium','high','critical']} allLabel="All Severities" />
        <FilterSelect value={resolved} onChange={v => { setResolved(v); setPage(0); }}
          options={['true','false']} allLabel="All" />
      </Toolbar>

      <TableShell
        headers={['User', 'Violation', 'Severity', 'Description', 'Resolved', 'Date']}
        footer={
          <PaginationFooter
            page={page} pageCount={pageCount} total={total} pageSize={PAGE_SIZE} loading={loading}
            onFirst={() => setPage(0)} onPrev={() => setPage(p => Math.max(0, p - 1))}
            onNext={() => setPage(p => Math.min(pageCount - 1, p + 1))} onLast={() => setPage(pageCount - 1)}
          />
        }
      >
        {loading ? <tbody><SkeletonRows cols={6} /></tbody> : error ? (
          <tbody><tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-rose-500">{error}</td></tr></tbody>
        ) : data.length === 0 ? (
          <tbody><EmptyState label="warnings" /></tbody>
        ) : (
          <AnimatePresence mode="wait">
            <motion.tbody key={`${page}-${severity}-${resolved}`} variants={containerVariants} initial="hidden" animate="visible">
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
