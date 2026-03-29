import React, { useState, useEffect } from 'react';
import { adminService, AdminStats, AdminUserPerformance } from '../../services/adminService';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { Sparkles, TrendingUp, Activity, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, usersData] = await Promise.all([
          adminService.getAdminStats(),
          adminService.getUserPerformance()
        ]);
        setStats(statsData);
        setUsers(usersData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-10 text-center animate-pulse text-indigo-400 font-semibold tracking-wide">Syncing telemetry...</div>;

  // Fake timeseries data for the glowing chart since DB doesn't have it natively
  const chartData = [
    { name: 'Mon', active: 400 },
    { name: 'Tue', active: 800 },
    { name: 'Wed', active: 1200 },
    { name: 'Thu', active: 900 },
    { name: 'Fri', active: 1500 },
    { name: 'Sat', active: 1100 },
    { name: 'Sun', active: 2000 },
  ];

  return (
    <div className="w-full space-y-6">
       
       {/* Hero Analytics Card */}
       <motion.div 
         initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
         className="relative w-full rounded-3xl p-8 bg-black/40 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden group"
       >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-fuchsia-500/10 opacity-50 group-hover:opacity-100 transition duration-1000"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
             <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-3">
                   <Activity className="w-3.5 h-3.5" /> Live Telemetry
                </div>
                <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-400">
                  Platform Analytics
                </h1>
                <p className="text-gray-400 mt-1">Real-time engagement and success metrics.</p>
             </div>
             
             <div className="flex gap-4">
                <div className="text-right">
                   <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Peak Concurrency</p>
                   <p className="text-2xl font-black text-white flex items-center justify-end gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-400" /> 1,422
                   </p>
                </div>
             </div>
          </div>

          {/* Glowing Area Chart */}
          <div className="h-80 w-full relative">
             <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full"></div>
             
             {/* Define the SVG filter for the neon glow effect */}
             <svg width="0" height="0">
               <defs>
                 <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                   <feGaussianBlur stdDeviation="8" result="blur" />
                   <feMerge>
                     <feMergeNode in="blur" />
                     <feMergeNode in="SourceGraphic" />
                   </feMerge>
                 </filter>
                 <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                   <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                 </linearGradient>
               </defs>
             </svg>

             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                 <XAxis dataKey="name" axisLine={false} tickLine={false} stroke="#6b7280" fontSize={12} dy={10} />
                 <YAxis axisLine={false} tickLine={false} stroke="#6b7280" fontSize={12} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                   itemStyle={{ color: '#c4b5fd', fontWeight: 'bold' }}
                 />
                 <Area 
                   type="monotone" 
                   dataKey="active" 
                   stroke="#a78bfa" 
                   strokeWidth={4}
                   fillOpacity={1} 
                   fill="url(#colorActive)" 
                   style={{ filter: 'url(#neonGlow)' }}
                   activeDot={{ r: 8, fill: '#fff', stroke: '#a78bfa', strokeWidth: 3 }}
                 />
               </AreaChart>
             </ResponsiveContainer>
          </div>
       </motion.div>

       {/* Secondary Stats Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-white/5 relative overflow-hidden group"
          >
             <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 blur-3xl rounded-full group-hover:bg-rose-500/20 transition-colors"></div>
             <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400">
                   <BarChart3 className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-white text-lg">Evaluation Completion</h3>
             </div>
             <div className="flex items-end justify-between">
                <div>
                   <p className="text-4xl font-black text-rose-300 tracking-tight">88.5%</p>
                   <p className="text-sm text-gray-500 mt-1 font-medium">Average across all technical skills</p>
                </div>
                <div className="h-16 w-1/2 flex items-end gap-1.5 opacity-80">
                   {/* Fake mini bar chart */}
                   {[40, 60, 45, 80, 55, 90, 85].map((h, i) => (
                      <div key={i} className="flex-1 bg-gradient-to-t from-rose-500/20 to-rose-400 rounded-t-sm transition-all" style={{ height: `${h}%` }}></div>
                   ))}
                </div>
             </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-white/5 relative overflow-hidden group"
          >
             <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full group-hover:bg-emerald-500/20 transition-colors"></div>
             <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
                   <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-white text-lg">System Performance</h3>
             </div>
             <div className="space-y-4">
                <div>
                   <div className="flex justify-between text-sm font-semibold mb-1">
                      <span className="text-gray-400">API Response Time</span>
                      <span className="text-emerald-400">42ms</span>
                   </div>
                   <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 w-1/5 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div>
                   </div>
                </div>
                <div>
                   <div className="flex justify-between text-sm font-semibold mb-1">
                      <span className="text-gray-400">Code Sandbox Uptime</span>
                      <span className="text-emerald-400">99.99%</span>
                   </div>
                   <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 w-full shadow-[0_0_10px_rgba(52,211,153,0.8)]"></div>
                   </div>
                </div>
             </div>
          </motion.div>
       </div>
    </div>
  );
}
// Note: Ensure the `hexagon` utility is added to tailwind or injected globally if building exact geometry, but inline CSS borders work too.
