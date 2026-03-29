import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableHeader, TableCell, TableRow, TableHead } from '@/components/ui/table';
import { 
  Users, BarChart3, ShieldAlert, CheckCircle, 
  Trash2, UserX, UserCheck, ShieldClose, 
  RefreshCcw, Filter, Download, MoreHorizontal 
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const AdminAIEvalDashboard: React.FC = () => {
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, premium: 0, blocked: 0, avg_cri: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // Realtime subscription for live score updates
    const channel = supabase
      .channel('ai-eval-scores-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ai_eval_scores' }, () => fetchData())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: scores } = await supabase
        .from('ai_eval_scores')
        .select(`
          *,
          user_profiles:user_id (
            full_name, avatar_url, is_premium, is_blocked
          )
        `)
        .order('created_at', { ascending: false });

      setEvaluations(scores || []);
      
      // Calculate Stats
      if (scores) {
        setStats({
          total: scores.length,
          premium: scores.filter(s => s.user_profiles?.is_premium).length,
          blocked: scores.filter(s => s.user_profiles?.is_blocked).length,
          avg_cri: scores.reduce((acc, s) => acc + (s.final_cri_score || 0), 0) / scores.length
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const togglePremium = async (userId: string, current: boolean) => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ is_premium: !current })
      .eq('user_id', userId);
    
    if (!error) toast.success(`Premium access ${!current ? 'granted' : 'revoked'}`);
    fetchData();
  };

  const toggleBlock = async (userId: string, current: boolean) => {
    const { error } = await supabase
      .from('user_profiles')
      .update({ is_blocked: !current })
      .eq('user_id', userId);

    if (!error) toast.warning(`Student ${!current ? 'blocked' : 'unblocked'}`);
    fetchData();
  };

  const deleteEntry = async (id: string) => {
    const { error } = await supabase.from('ai_eval_scores').delete().eq('id', id);
    if (!error) toast.error("Evaluation record deleted.");
    fetchData();
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-200">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">AI Evaluation Governance</h1>
            <p className="text-slate-400">Admin dashboard for managing student performance and platform access.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="bg-slate-900 border-slate-800" onClick={fetchData}>
              <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-500">
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Evals', value: stats.total, icon: Users, color: 'text-blue-400' },
            { label: 'Avg CRI', value: stats.avg_cri.toFixed(1), icon: BarChart3, color: 'text-indigo-400' },
            { label: 'Premium Users', value: stats.premium, icon: CheckCircle, color: 'text-green-400' },
            { label: 'Blocked Users', value: stats.blocked, icon: ShieldAlert, color: 'text-red-400' }
          ].map((stat, i) => (
            <Card key={i} className="border-slate-800 bg-slate-900/40">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color} opacity-20`} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Evaluation Table */}
        <Card className="border-slate-800 bg-slate-900/40">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800">
            <div>
              <CardTitle className="text-lg font-bold text-white">Student Leaderboard & Access</CardTitle>
              <CardDescription>Real-time analytics for all completed AI evaluations.</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="h-8 bg-slate-950 border-slate-800 text-slate-400">
                <Filter className="mr-2 h-3.3 w-3.3" /> Filter
              </Button>
            </div>
          </CardHeader>
          <Table>
            <TableHeader className="bg-slate-950/50">
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400 font-bold uppercase text-[10px]">Student</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase text-[10px]">Career / Skill</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase text-[10px] text-center">CRI Score</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase text-[10px]">Access Level</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase text-[10px]">Status</TableHead>
                <TableHead className="text-slate-400 font-bold uppercase text-[10px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {evaluations.map((item) => (
                <TableRow key={item.id} className="border-slate-800 hover:bg-slate-800/10 transition-colors">
                  <TableCell className="font-medium text-white">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-xs font-bold text-indigo-400 border border-indigo-500/20">
                        {item.user_profiles?.full_name?.charAt(0) || 'U'}
                      </div>
                      {item.user_profiles?.full_name || 'Anonymous User'}
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-400">
                    <div className="flex flex-col">
                      <span className="text-slate-200 text-sm">{item.career_id || 'Not specified'}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-500">{item.skill_id}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-mono text-sm px-3">
                      {Math.round(item.final_cri_score)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <button 
                      onClick={() => togglePremium(item.user_id, item.user_profiles?.is_premium)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold transition-all ${
                        item.user_profiles?.is_premium 
                        ? 'bg-yellow-500/10 text-yellow-500 ring-1 ring-yellow-500/20' 
                        : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <CheckCircle className={`h-3 w-3 ${item.user_profiles?.is_premium ? 'block' : 'hidden'}`} />
                      {item.user_profiles?.is_premium ? 'PREMIUM' : 'BASIC'}
                    </button>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.user_profiles?.is_blocked ? 'destructive' : 'secondary'} className="rounded-none text-[10px] font-black tracking-widest px-2 py-0.5">
                      {item.user_profiles?.is_blocked ? 'BLOCKED' : 'ACTIVE'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white" onClick={() => toggleBlock(item.user_id, item.user_profiles?.is_blocked)}>
                        {item.user_profiles?.is_blocked ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-900/50 hover:bg-red-500/10 hover:text-red-500" onClick={() => deleteEntry(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};
