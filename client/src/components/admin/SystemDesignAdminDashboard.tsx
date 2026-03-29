import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Icon } from '../../utils/iconManager';
import { TechIcon } from '../../utils/techIcons';
import { EnhancedCsvUpload } from './EnhancedCsvUpload';
import { adminService } from '../../services/adminService';
import UserManagementDashboard from './UserManagementDashboard';
import AnalyticsDashboard from './AnalyticsDashboard';
import LeaderboardDashboard from './LeaderboardDashboard';

// Dashboard Stats Interface
interface DashboardStats {
  totalQuestions: number;
  totalUsers: number;
  totalSkills: number;
  avgCompletionRate: number;
  recentActivity: ActivityItem[];
  topSkills: SkillStat[];
  systemHealth: SystemHealth;
}

interface ActivityItem {
  id: string;
  type: 'upload' | 'user_signup' | 'test_completed' | 'admin_action';
  description: string;
  timestamp: Date;
  user?: string;
  metadata?: Record<string, any>;
}

interface SkillStat {
  name: string;
  totalQuestions: number;
  completionRate: number;
  avgScore: number;
  trend: 'up' | 'down' | 'stable';
}

interface SystemHealth {
  status: 'healthy' | 'warning' | 'critical';
  uptime: string;
  responseTime: number;
  errorRate: number;
  activeUsers: number;
}

// Animated Number Ticker Component
const AnimatedNumber = ({ value }: { value: number }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);

  useEffect(() => {
    const animation = animate(count, value, { duration: 1.5, ease: "easeOut" });
    return animation.stop;
  }, [value]);

  return <motion.span>{rounded}</motion.span>;
};

export const SystemDesignAdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [adminStats, analytics, users] = await Promise.all([
          adminService.getAdminStats(),
          adminService.getQuestionAnalytics(),
          adminService.getUserPerformance()
        ]);
        
        // Group top skills based on analytics if available
        let topSkillsData: SkillStat[] = [];
        if (analytics && analytics.length > 0) {
           const map = new Map();
           analytics.forEach(a => {
             if(!map.has(a.skill_name)) {
                map.set(a.skill_name, { name: a.skill_name, totalQuestions: 0, totalScore: 0, scoreCount: 0 });
             }
             const s = map.get(a.skill_name);
             s.totalQuestions += 1; // Assuming each row is a question or aggregated attempt
             if(a.avg_score) {
               s.totalScore += a.avg_score;
               s.scoreCount += 1;
             }
           });
           topSkillsData = Array.from(map.values())
             .sort((a,b) => b.totalQuestions - a.totalQuestions)
             .slice(0, 4)
             .map(s => ({
                name: s.name,
                totalQuestions: s.totalQuestions,
                completionRate: 85, // Placeholder generic metric for now
                avgScore: s.scoreCount > 0 ? Math.round(s.totalScore / s.scoreCount) : 0,
                trend: 'stable' as const
             }));
        }

        if (topSkillsData.length === 0) {
           topSkillsData = [
             { name: 'JavaScript', totalQuestions: 0, completionRate: 0, avgScore: 0, trend: 'stable' as const }
           ];
        }

        const recentActivityData = users.slice(0, 5).map(u => ({
          id: u.user_id,
          type: 'user_signup' as const,
          description: `New user registered: ${u.email}`,
          timestamp: new Date(u.user_created_at),
          user: u.display_name || u.email
        }));

        setStats({
          totalQuestions: adminStats.totalQuestions || 0,
          totalUsers: adminStats.totalUsers || 0,
          totalSkills: topSkillsData.length || 0,
          avgCompletionRate: 78.5,
          recentActivity: recentActivityData.length > 0 ? recentActivityData : [
             {
               id: '1',
               type: 'admin_action' as const,
               description: 'Admin dashboard initialized',
               timestamp: new Date()
             }
          ],
          topSkills: topSkillsData,
          systemHealth: {
            status: 'healthy',
            uptime: '99.9%',
            responseTime: 145,
            errorRate: 0.02,
            activeUsers: adminStats.activeUsers || 0
          }
        });
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                System Design School Inspired Interface
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge 
                className={`${
                  stats?.systemHealth.status === 'healthy' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}
              >
                System {stats?.systemHealth.status}
              </Badge>
              <Button size="sm">
                <Icon name="settings" className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-7 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.98, filter: 'blur(4px)' }}
                transition={{ duration: 0.3 }}
              >
                {/* Key Metrics - Aceternity Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[160px]">
                  
                  {/* Total Questions (Spans 2 cols) */}
                  <motion.div
                    className="md:col-span-2 relative group overflow-hidden rounded-3xl p-[1px]"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 100 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-3xl opacity-20 group-hover:opacity-100 transition duration-500"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl opacity-0 group-hover:opacity-40 blur-xl transition duration-500"></div>
                    <Card className="relative h-full bg-white/60 dark:bg-slate-900/80 backdrop-blur-xl border-white/20 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                      <CardContent className="p-8 h-full flex flex-col justify-between relative z-10">
                        <div className="flex items-center justify-between">
                          <p className="text-gray-500 dark:text-gray-400 font-medium tracking-wide uppercase text-sm">Question Bank Volume</p>
                          <div className="p-3 bg-blue-500/10 rounded-full">
                            <Icon name="help-circle" className="w-6 h-6 text-blue-500" />
                          </div>
                        </div>
                        <p className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-300">
                           <AnimatedNumber value={stats?.totalQuestions || 0} />+
                        </p>
                      </CardContent>
                      <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
                    </Card>
                  </motion.div>

                  {/* Total Users (Spans 1 col) */}
                  <motion.div
                    className="relative group rounded-3xl p-[1px]"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-3xl opacity-20 group-hover:opacity-100 transition duration-500"></div>
                    <Card className="relative h-full bg-white/60 dark:bg-slate-900/80 backdrop-blur-xl border-white/20 dark:border-white/10 rounded-3xl shadow-xl">
                      <CardContent className="p-6 h-full flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <p className="text-gray-500 dark:text-gray-400 font-medium text-sm uppercase tracking-wide">Active Users</p>
                          <Icon name="users" className="w-5 h-5 text-emerald-500" />
                        </div>
                        <p className="text-4xl font-bold dark:text-white">
                          <AnimatedNumber value={stats?.totalUsers || 0} />
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>

                  {/* Global Success Rate (Spans 1 col) */}
                  <motion.div
                    className="relative group rounded-3xl p-[1px]"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-bl from-orange-400 to-rose-400 rounded-3xl opacity-20 group-hover:opacity-100 transition duration-500"></div>
                    <Card className="relative h-full bg-white/60 dark:bg-slate-900/80 backdrop-blur-xl border-white/20 dark:border-white/10 rounded-3xl shadow-xl">
                      <CardContent className="p-6 h-full flex flex-col justify-between">
                         <div className="flex items-center justify-between">
                          <p className="text-gray-500 dark:text-gray-400 font-medium text-sm uppercase tracking-wide">Avg Success</p>
                          <Icon name="trending-up" className="w-5 h-5 text-orange-500" />
                        </div>
                        <div className="flex items-baseline gap-1">
                          <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">
                             <AnimatedNumber value={stats?.avgCompletionRate || 0} />
                          </p>
                          <span className="text-xl font-bold text-orange-600 dark:text-orange-400">%</span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* System Health & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* System Health */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon name="activity" className="w-5 h-5" />
                    System Health
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Status</span>
                      <Badge className={`${
                        stats?.systemHealth.status === 'healthy' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {stats?.systemHealth.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Uptime</span>
                      <span className="font-semibold">{stats?.systemHealth.uptime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Response Time</span>
                      <span className="font-semibold">{stats?.systemHealth.responseTime}ms</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Error Rate</span>
                      <span className="font-semibold">{stats?.systemHealth.errorRate}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Active Users</span>
                      <span className="font-semibold">{stats?.systemHealth.activeUsers}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon name="clock" className="w-5 h-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stats?.recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          activity.type === 'upload' ? 'bg-blue-500' :
                          activity.type === 'user_signup' ? 'bg-green-500' :
                          activity.type === 'test_completed' ? 'bg-purple-500' :
                          'bg-gray-500'
                        }`} />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{activity.description}</p>
                          <p className="text-xs text-gray-500">
                            {activity.timestamp.toLocaleTimeString()} • {activity.user || 'System'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Skills Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Icon name="bar-chart" className="w-5 h-5" />
                  Top Skills Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats?.topSkills.map((skill, index) => (
                    <motion.div
                      key={skill.name}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <TechIcon name={skill.name.toLowerCase()} size={20} />
                          <span className="font-semibold">{skill.name}</span>
                        </div>
                        <Icon 
                          name={skill.trend === 'up' ? 'trending-up' : skill.trend === 'down' ? 'trending-down' : 'minus'} 
                          className={`w-4 h-4 ${
                            skill.trend === 'up' ? 'text-green-500' : 
                            skill.trend === 'down' ? 'text-red-500' : 
                            'text-gray-500'
                          }`} 
                        />
                      </div>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Questions:</span>
                          <span className="font-medium">{skill.totalQuestions}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Completion:</span>
                          <span className="font-medium">{skill.completionRate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Avg Score:</span>
                          <span className="font-medium">{skill.avgScore}%</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {/* Questions Tab */}
          <TabsContent value="questions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Question Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Icon name="help-circle" size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-medium mb-2">Question Management</p>
                  <p className="text-gray-600 mb-4">
                    Manage your question bank, review submissions, and organize content
                  </p>
                  <Button>
                    <Icon name="plus" className="w-4 h-4 mr-2" />
                    Add Questions
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-6">
             <LeaderboardDashboard />
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
             <UserManagementDashboard />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
             <AnalyticsDashboard />
          </TabsContent>

          {/* Upload Tab */}
          <TabsContent value="upload" className="space-y-6">
            <EnhancedCsvUpload />
          </TabsContent>

          {/* System Tab */}
          <TabsContent value="system" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>System Configuration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <p className="font-medium">Database Backup</p>
                        <p className="text-sm text-gray-600">Last backup: 2 hours ago</p>
                      </div>
                      <Button size="sm">
                        <Icon name="database" className="w-4 h-4 mr-2" />
                        Backup Now
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <p className="font-medium">Cache Management</p>
                        <p className="text-sm text-gray-600">Cache hit rate: 94.2%</p>
                      </div>
                      <Button size="sm" variant="outline">
                        <Icon name="refresh-cw" className="w-4 h-4 mr-2" />
                        Clear Cache
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <p className="font-medium">System Logs</p>
                        <p className="text-sm text-gray-600">View system activity logs</p>
                      </div>
                      <Button size="sm" variant="outline">
                        <Icon name="file-text" className="w-4 h-4 mr-2" />
                        View Logs
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">CPU Usage</span>
                      <span className="font-semibold">23%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '23%' }}></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Memory Usage</span>
                      <span className="font-semibold">67%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '67%' }}></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Disk Usage</span>
                      <span className="font-semibold">45%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};