import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { 
  Trophy, Target, Code, Brain, 
  ChevronRight, TrendingUp, Sparkles, Zap
} from 'lucide-react';
import { motion } from 'framer-motion';

export const UserAIDashboard: React.FC = () => {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('ai_eval_scores')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      setResults(data || []);
      setLoading(false);
    };

    fetchUserData();
  }, []);

  // Skill mappings for Radar Chart (Mocked based on categories)
  const radarData = [
    { subject: 'Theory', A: 85, fullMark: 100 },
    { subject: 'Problem Solving', A: 92, fullMark: 100 },
    { subject: 'Strategy', A: 78, fullMark: 100 },
    { subject: 'Performance', A: 65, fullMark: 100 },
    { subject: 'Security', A: 88, fullMark: 100 },
  ];

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-950">
      <div className="space-y-4 text-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto" />
        <p className="text-slate-400">Syncing AI Analytics...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 text-slate-200">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Your Technical DNA</h1>
            <p className="text-slate-400">Deep-dive into your cross-phase AI evaluation results.</p>
          </div>
          <Button className="bg-indigo-600 hover:bg-indigo-500 font-bold px-8 shadow-lg shadow-indigo-500/20">
            Start New Evaluation <Zap className="ml-2 h-4 w-4 fill-white" />
          </Button>
        </header>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Radar Skill Chart */}
          <Card className="lg:col-span-1 border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-indigo-400" /> Skill Competency
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar
                    name="Skills"
                    dataKey="A"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.4}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* CRI Trend Analysis */}
          <Card className="lg:col-span-2 border-slate-800 bg-slate-900/40 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-400" /> Learning Trajectory
              </CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={results}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="created_at" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
                    itemStyle={{ color: '#6366f1' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="final_cri_score" 
                    stroke="#6366f1" 
                    strokeWidth={4}
                    dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Career Alignment Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-slate-800 bg-slate-900/40 hover:border-indigo-500/50 transition-all cursor-pointer group">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 mb-2">
                <Code className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">Coding Prowess</CardTitle>
              <CardDescription>Advanced technical implementation skills.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Efficiency</span>
                <span className="text-white font-bold">88%</span>
              </div>
              <Progress value={88} className="h-1 bg-slate-800" />
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/40 hover:border-indigo-500/50 transition-all cursor-pointer group">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 mb-2">
                <Brain className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">Tactical Thinking</CardTitle>
              <CardDescription>Strategic problem solving capacity.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Decision Speed</span>
                <span className="text-white font-bold">92%</span>
              </div>
              <Progress value={92} className="h-1 bg-slate-800" />
            </CardContent>
          </Card>

          <Card className="border-indigo-500/30 bg-indigo-500/5 hover:bg-indigo-500/10 transition-all cursor-pointer ring-1 ring-indigo-500/20 group">
            <CardHeader>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400 mb-2">
                <Sparkles className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">AI Career Match</CardTitle>
              <CardDescription>Top roles based on your latest CRI.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-indigo-500 text-white border-none">Architect</Badge>
                <Badge className="bg-indigo-500/20 text-indigo-400 border-indigo-500/30">Lead Engineer</Badge>
              </div>
              <Button variant="link" className="text-indigo-400 mt-4 p-0 h-auto font-bold flex items-center justify-start">
                View Open Jobs <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
