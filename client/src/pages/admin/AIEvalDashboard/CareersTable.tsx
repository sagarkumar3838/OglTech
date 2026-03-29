import React, { useState, useEffect, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import { motion } from 'framer-motion';
import { Skeleton } from '../../../components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../../components/ui/tooltip';
import { Pencil, Trash2 } from 'lucide-react';
import { fetchCareers } from './data';
import type { Career } from './types';
import { cn } from '../../../lib/utils';

const col = createColumnHelper<Career>();

const EXP_VARIANT: Record<string, string> = {
  'junior':    'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
  'mid-level': 'bg-blue-500/15    text-blue-600    border-blue-500/30',
  'senior':    'bg-purple-500/15  text-purple-600  border-purple-500/30',
};

const rowVariants = {
  hidden:  { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};
const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.05 } },
};

interface CareersTableProps {
  onTotalChange: (n: number) => void;
}

export function CareersTable({ onTotalChange }: CareersTableProps) {
  const [data, setData]       = useState<Career[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchCareers()
      .then(rows => { setData(rows); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { if (data.length > 0) onTotalChange(data.length); }, [data.length]); // eslint-disable-line

  const columns = useMemo(() => [
    col.accessor('name', {
      header: 'Career',
      cell: info => <span className="font-medium text-slate-800 text-sm">{info.getValue()}</span>,
    }),
    col.accessor('description', {
      header: 'Description',
      cell: info => (
        <p className="max-w-[400px] truncate text-sm text-slate-500">{info.getValue()}</p>
      ),
    }),
    col.accessor('experience_level', {
      header: 'Level',
      cell: info => {
        const v = info.getValue();
        const cls = EXP_VARIANT[v?.toLowerCase()] ?? 'bg-slate-100 text-slate-500 border-slate-200';
        return (
          <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border', cls)}>
            {v}
          </span>
        );
      },
    }),
    col.accessor('skills', {
      header: 'Skills',
      cell: info => {
        const skills = info.getValue() ?? [];
        return (
          <div className="flex flex-wrap gap-1 max-w-[260px]">
            {skills.slice(0, 5).map(s => (
              <span
                key={s.name}
                className={cn(
                  'text-[10px] px-1.5 py-0.5 rounded border font-mono',
                  s.required
                    ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                )}
              >
                {s.name}
              </span>
            ))}
            {skills.length > 5 && (
              <span className="text-[10px] text-slate-400">+{skills.length - 5}</span>
            )}
          </div>
        );
      },
    }),
    col.accessor('created_at', {
      header: 'Created',
      cell: info => (
        <span className="text-xs text-slate-400">
          {new Date(info.getValue()).toLocaleDateString()}
        </span>
      ),
    }),
    col.display({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="p-1.5 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  onClick={() => alert(`Edit career ${row.original.id}`)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="text-xs">Edit</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  onClick={() => alert(`Delete career ${row.original.id}`)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="text-xs">Delete</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      ),
    }),
  ], []);

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div className="rounded-xl border border-slate-200/60 shadow-sm bg-white overflow-hidden">
      <table className="w-full text-sm border-collapse">
        <thead>
          {table.getHeaderGroups().map(hg => (
            <tr key={hg.id} className="border-b border-slate-200/60 bg-slate-50/70">
              {hg.headers.map(h => (
                <th key={h.id} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                  {flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        {loading ? (
          <tbody>
            {Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-b border-slate-200/60">
                {Array.from({ length: columns.length }).map((_, j) => (
                  <td key={j} className="px-4 py-3">
                    <Skeleton className="h-4 rounded-md bg-slate-100" style={{ width: `${50 + (j * 20) % 40}%` }} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ) : error ? (
          <tbody>
            <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-rose-500">{error}</td></tr>
          </tbody>
        ) : (
          <motion.tbody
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
                  <td key={cell.id} className="px-4 py-3 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </motion.tr>
            ))}
          </motion.tbody>
        )}
      </table>
    </div>
  );
}
