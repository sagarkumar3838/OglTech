import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useReactTable, getCoreRowModel, flexRender, createColumnHelper,
} from '@tanstack/react-table';
import {
  SemanticBadge, DIFF_CLS, EmptyState, SkeletonRows,
  Toolbar, TableShell, PaginationFooter, ActionButtons, TruncCell,
  FilterSelect, rowVariants, containerVariants,
} from '../shared';
import { fetchMcqQuestions, deleteMcqQuestion, seedMcqQuestions } from '../data';
import type { AiEvalMcqQuestion } from '../types';

const col = createColumnHelper<AiEvalMcqQuestion>();
const PAGE_SIZE = 20;

const ANSWER_CLS: Record<string, string> = {
  A: 'bg-blue-500/15 text-blue-600 border-blue-500/30',
  B: 'bg-violet-500/15 text-violet-600 border-violet-500/30',
  C: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  D: 'bg-rose-500/15 text-rose-600 border-rose-500/30',
};

export function McqQuestionsView({ onTotal }: { onTotal: (n: number) => void }) {
  const [data, setData]       = useState<AiEvalMcqQuestion[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [search, setSearch]         = useState('');
  const [debSearch, setDebSearch]   = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [category, setCategory]     = useState('all');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(() => { setDebSearch(search); setPage(0); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async (p = page) => {
    setLoading(true); setError(null);
    try {
      const res = await fetchMcqQuestions(p, PAGE_SIZE, { difficulty, category, search: debSearch });
      setData(res.rows); setTotal(res.total);
      if (categories.length === 0 && res.rows.length > 0) {
        // collect unique categories from loaded data
      }
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, difficulty, category, debSearch]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (total > 0) onTotal(total); }, [total]); // eslint-disable-line

  const handleSeed = async () => {
    setSeeding(true);
    try { await seedMcqQuestions(); await load(0); setPage(0); }
    catch (e: any) { alert(e.message); }
    finally { setSeeding(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this question?')) return;
    setActionId(id);
    try { await deleteMcqQuestion(id); await load(); }
    catch (e: any) { alert(e.message); }
    finally { setActionId(null); }
  };

  const columns = [
    col.accessor('question_text', {
      header: 'Question',
      cell: i => <TruncCell value={i.getValue()} />,
    }),
    col.accessor('category', {
      header: 'Category',
      cell: i => <span className="text-xs font-mono text-slate-500">{i.getValue()}</span>,
    }),
    col.accessor('difficulty', {
      header: 'Difficulty',
      cell: i => <SemanticBadge value={i.getValue()} map={DIFF_CLS} />,
    }),
    col.accessor('correct_answer', {
      header: 'Answer',
      cell: i => (
        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[11px] font-bold border ${ANSWER_CLS[i.getValue()] ?? ''}`}>
          {i.getValue()}
        </span>
      ),
    }),
    col.accessor('created_at', {
      header: 'Created',
      cell: i => <span className="text-xs text-slate-400">{new Date(i.getValue()).toLocaleDateString()}</span>,
    }),
    col.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <ActionButtons
          busy={actionId === row.original.id}
          onEdit={() => alert(`Edit ${row.original.id} — wire up modal`)}
          onDelete={() => handleDelete(row.original.id)}
        />
      ),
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
  const filterKey = `${page}-${difficulty}-${category}-${debSearch}`;

  return (
    <div className="flex flex-col h-full">
      <Toolbar search={search} onSearch={v => { setSearch(v); setPage(0); }} onRefresh={() => load()} loading={loading}>
        <FilterSelect value={difficulty} onChange={v => { setDifficulty(v); setPage(0); }}
          options={['easy','medium','hard','beginner','intermediate','advanced']} allLabel="All Difficulties" />
        <FilterSelect value={category} onChange={v => { setCategory(v); setPage(0); }}
          options={['HTML','CSS','JavaScript','React','Algorithms','Python','TypeScript']} allLabel="All Categories" />
      </Toolbar>

      <TableShell
        headers={['Question', 'Category', 'Difficulty', 'Answer', 'Created', 'Actions']}
        footer={
          <PaginationFooter
            page={page} pageCount={pageCount} total={total} pageSize={PAGE_SIZE} loading={loading}
            onFirst={() => setPage(0)} onPrev={() => setPage(p => Math.max(0, p - 1))}
            onNext={() => setPage(p => Math.min(pageCount - 1, p + 1))} onLast={() => setPage(pageCount - 1)}
          />
        }
      >
        {loading ? (
          <tbody><SkeletonRows cols={6} /></tbody>
        ) : error ? (
          <tbody><tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-rose-500">{error}</td></tr></tbody>
        ) : data.length === 0 ? (
          <tbody><EmptyState label="MCQ questions" onSeed={handleSeed} seedLabel="Seed 5 sample questions" seeding={seeding} /></tbody>
        ) : (
          <AnimatePresence mode="wait">
            <motion.tbody key={filterKey} variants={containerVariants} initial="hidden" animate="visible">
              {table.getRowModel().rows.map(row => (
                <motion.tr key={row.id} variants={rowVariants}
                  className="border-b border-slate-200/60 hover:bg-slate-50/50 transition-colors">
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
