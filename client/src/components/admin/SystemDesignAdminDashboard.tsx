import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Icon } from '../../utils/iconManager';
import { TechIcon } from '../../utils/techIcons';
import { EnhancedCsvUpload } from './EnhancedCsvUpload';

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

export const SystemDesignAdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data - replace with real API calls
  useEffect(() => {
    const mockStats: DashboardStats = {
      totalQuestions: 5247,
      totalUsers: 12834,
      totalSkills: 45,
      avgCompletionRate: 78.5,
      recentActivity: [
        {
          id: '1',
          type: 'upload',
          description: 'Admin uploaded 50 React questions',
          timestamp: new Date(Date.now() - 1000 * 60 * 5),
          user: 'admin@skilleval.com'
        },
        {
          id: '2', 
          type: 'user_signup',
          description: 'New user registered: john.doe@example.com',
          timestamp: new Date(Date.now() - 1000 * 60 * 15),
        },
        {
          id: '3',
          type: 'test_completed',
          description: 'User completed JavaScript Advanced test (Score: 85%)',
          timestamp: new Date(Date.now() - 1000 * 60 * 30),
          user: 'jane.smith@example.com'
        }
      ],
      topSkills: [
        { name: 'JavaScript', totalQuestions: 450, completionRate: 82, avgScore: 76, trend: 'up' },
        { name: 'React', totalQuestions: 380, completionRate: 79, avgScore: 74, trend: 'up' },
        { name: 'Python', totalQuestions: 420, completionRate: 75, avgScore: 78, trend: 'stable' },
        { name: 'Node.js', totalQuestions: 290, completionRate: 71, avgScore: 72, trend: 'down' }
      ],
      systemHealth: {
        status: 'healthy',
        uptime: '99.9%',
        responseTime: 145,
        errorRate: 0.02,
        activeUsers: 234
      }
    };

    setTimeout(() => {
      setStats(mockStats);
      setLoading(false);
    }, 1000);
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
          <TabsList className="grid w-full grid-cols-6 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm">Total Questions</p>
                        <p className="text-3xl font-bold">{stats?.totalQuestions.toLocaleString()}</p>
                      </div>
                      <Icon name="help-circle" className="w-8 h-8 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100 text-sm">Total Users</p>
                        <p className="text-3xl font-bold">{stats?.totalUsers.toLocaleString()}</p>
                      </div>
                      <Icon name="users" className="w-8 h-8 text-green-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm">Skills Available</p>
                        <p className="text-3xl font-bold">{stats?.totalSkills}</p>
                      </div>
                      <Icon name="code" className="w-8 h-8 text-purple-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-100 text-sm">Completion Rate</p>
                        <p className="text-3xl font-bold">{stats?.avgCompletionRate}%</p>
                      </div>
                      <Icon name="trending-up" className="w-8 h-8 text-orange-200" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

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

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Icon name="users" size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-medium mb-2">User Management</p>
                  <p className="text-gray-600 mb-4">
                    Manage user accounts, permissions, and activity
                  </p>
                  <Button>
                    <Icon name="user-plus" className="w-4 h-4 mr-2" />
                    Add User
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Analytics & Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Icon name="bar-chart" size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-medium mb-2">Analytics Dashboard</p>
                  <p className="text-gray-600 mb-4">
                    View detailed analytics, generate reports, and track performance
                  </p>
                  <Button>
                    <Icon name="download" className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </div>
              </CardContent>
            </Card>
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