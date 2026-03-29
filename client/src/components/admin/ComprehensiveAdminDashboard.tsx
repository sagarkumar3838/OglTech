import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  BarChart3, 
  TrendingUp, 
  Activity,
  Brain,
  Code,
  Trophy,
  Target,
  Zap,
  Database,
  Shield,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { cn } from '../../lib/utils';
import { countHighPerformers, formatCRIPercentage, calculateAverageCRI } from '../../utils/criUtils';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalQuestions: number;
  totalEvaluations: number;
  avgCRIScore: number;
  systemHealth: number;
  codingProblems: number;
  careerPaths: number;
}

interface ActivityItem {
  id: string;
  type: 'user_registration' | 'evaluation_completed' | 'question_added' | 'system_alert';
  message: string;
  timestamp: string;
  severity?: 'low' | 'medium' | 'high';
}

interface SkillAnalytics {
  skill: string;
  totalQuestions: number;
  avgScore: number;
  completionRate: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const ComprehensiveAdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 1247,
    activeUsers: 892,
    totalQuestions: 3456,
    totalEvaluations: 8934,
    avgCRIScore: 78.5,
    systemHealth: 98.2,
    codingProblems: 234,
    careerPaths: 12
  });

  // Sample CRI scores for calculation (in production, this would come from API)
  const [sampleCRIScores] = useState<number[]>([
    92.4, 88.7, 95.1, 87.3, 91.2, 89.8, 93.5, 86.9, 90.7, 94.2,
    85.6, 88.1, 92.8, 87.9, 91.5, 89.3, 93.1, 86.4, 90.2, 94.8,
    84.7, 87.5, 91.9, 88.6, 92.3, 89.7, 93.8, 85.9, 90.5, 94.1
  ]);

  // Calculate high performers count
  const highPerformersCount = countHighPerformers(sampleCRIScores, 90);
  const avgCRIPercentage = calculateAverageCRI(sampleCRIScores);

  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([
    {
      id: '1',
      type: 'user_registration',
      message: 'New user registered: john.doe@example.com',
      timestamp: '2 minutes ago'
    },
    {
      id: '2',
      type: 'evaluation_completed',
      message: 'React evaluation completed by user ID: 1234',
      timestamp: '5 minutes ago'
    },
    {
      id: '3',
      type: 'question_added',
      message: '25 new JavaScript questions added to database',
      timestamp: '15 minutes ago'
    },
    {
      id: '4',
      type: 'system_alert',
      message: 'High CPU usage detected on server-2',
      timestamp: '1 hour ago',
      severity: 'medium'
    }
  ]);

  const [skillAnalytics, setSkillAnalytics] = useState<SkillAnalytics[]>([
    { skill: 'React', totalQuestions: 450, avgScore: 82.3, completionRate: 78, difficulty: 'Medium' },
    { skill: 'JavaScript', totalQuestions: 523, avgScore: 79.1, completionRate: 85, difficulty: 'Easy' },
    { skill: 'Python', totalQuestions: 398, avgScore: 75.8, completionRate: 72, difficulty: 'Medium' },
    { skill: 'AWS', totalQuestions: 287, avgScore: 68.4, completionRate: 65, difficulty: 'Hard' },
    { skill: 'Node.js', totalQuestions: 312, avgScore: 77.2, completionRate: 70, difficulty: 'Medium' }
  ]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registration': return <Users className="w-4 h-4 text-green-500" />;
      case 'evaluation_completed': return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'question_added': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'system_alert': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'low': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const StatCard = ({ title, value, icon: Icon, change, changeType }: {
    title: string;
    value: string | number;
    icon: any;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
  }) => (
    <Card className="glass-card hover:shadow-lg transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{title}</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{value}</p>
            {change && (
              <div className={cn(
                "flex items-center mt-2 text-sm",
                changeType === 'positive' ? 'text-green-600' : 
                changeType === 'negative' ? 'text-red-600' : 'text-gray-600'
              )}>
                <TrendingUp className="w-4 h-4 mr-1" />
                {change}
              </div>
            )}
          </div>
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Comprehensive system overview and management
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            System Healthy
          </Badge>
          <Button variant="outline" size="sm">
            <Eye className="w-4 h-4 mr-2" />
            View Reports
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={Users}
          change="+12.5% from last month"
          changeType="positive"
        />
        <StatCard
          title="Active Users"
          value={stats.activeUsers.toLocaleString()}
          icon={Activity}
          change="+8.2% from last week"
          changeType="positive"
        />
        <StatCard
          title="Total Questions"
          value={stats.totalQuestions.toLocaleString()}
          icon={FileText}
          change="+156 this week"
          changeType="positive"
        />
        <StatCard
          title="Avg CRI Score"
          value={formatCRIPercentage(avgCRIPercentage)}
          icon={Brain}
          change="+2.3% improvement"
          changeType="positive"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Evaluations"
          value={stats.totalEvaluations.toLocaleString()}
          icon={BarChart3}
          change="+234 today"
          changeType="positive"
        />
        <StatCard
          title="Coding Problems"
          value={stats.codingProblems}
          icon={Code}
          change="+15 this week"
          changeType="positive"
        />
        <StatCard
          title="Career Paths"
          value={stats.careerPaths}
          icon={Target}
          change="2 new paths"
          changeType="positive"
        />
        <StatCard
          title="System Health"
          value={`${stats.systemHealth}%`}
          icon={Shield}
          change="Excellent"
          changeType="positive"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="cri">CRI System</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Skill Analytics */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Skill Performance Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {skillAnalytics.map((skill, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-slate-900 dark:text-white">
                            {skill.skill}
                          </span>
                          <Badge variant="outline" className={cn(
                            skill.difficulty === 'Easy' ? 'bg-green-50 text-green-700 border-green-200' :
                            skill.difficulty === 'Medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                            'bg-red-50 text-red-700 border-red-200'
                          )}>
                            {skill.difficulty}
                          </Badge>
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {skill.avgScore}% avg
                        </span>
                      </div>
                      <Progress value={skill.completionRate} className="h-2" />
                      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{skill.totalQuestions} questions</span>
                        <span>{skill.completionRate}% completion</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="w-5 h-5 mr-2" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-20 flex-col">
                    <Users className="w-6 h-6 mb-2" />
                    <span className="text-sm">Manage Users</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <FileText className="w-6 h-6 mb-2" />
                    <span className="text-sm">Add Questions</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Code className="w-6 h-6 mb-2" />
                    <span className="text-sm">Coding Problems</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <BarChart3 className="w-6 h-6 mb-2" />
                    <span className="text-sm">View Analytics</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Brain className="w-6 h-6 mb-2" />
                    <span className="text-sm">CRI System</span>
                  </Button>
                  <Button variant="outline" className="h-20 flex-col">
                    <Database className="w-6 h-6 mb-2" />
                    <span className="text-sm">Database</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cri" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="w-5 h-5 mr-2" />
                Cognitive Reasoning Intelligence (CRI) System
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    Average CRI Score
                  </h3>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    {formatCRIPercentage(avgCRIPercentage)}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    Across all evaluations
                  </p>
                </div>

                <div className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    Top Performers
                  </h3>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {highPerformersCount}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    CRI Score &gt; 90%
                  </p>
                </div>

                <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    Improvement Rate
                  </h3>
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                    +12.3%
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    Month over month
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                  CRI System Features
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-slate-700 dark:text-slate-300">
                      Multi-dimensional skill assessment
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-slate-700 dark:text-slate-300">
                      Adaptive difficulty progression
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-slate-700 dark:text-slate-300">
                      Real-time performance analytics
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-slate-700 dark:text-slate-300">
                      Career path recommendations
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>User Growth Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Analytics charts will be implemented here</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">
                  <div className="text-center">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Performance charts will be implemented here</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Recent System Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-900 dark:text-white">
                        {activity.message}
                      </p>
                      <div className="flex items-center mt-2 space-x-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {activity.timestamp}
                        </span>
                        {activity.severity && (
                          <Badge className={getSeverityColor(activity.severity)}>
                            {activity.severity}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center text-green-600">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Database
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Status</span>
                    <Badge className="bg-green-100 text-green-800 border-green-200">Healthy</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Response Time</span>
                    <span className="text-sm font-medium">12ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Connections</span>
                    <span className="text-sm font-medium">45/100</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center text-blue-600">
                  <Activity className="w-5 h-5 mr-2" />
                  API Server
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Status</span>
                    <Badge className="bg-green-100 text-green-800 border-green-200">Online</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">CPU Usage</span>
                    <span className="text-sm font-medium">23%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Memory</span>
                    <span className="text-sm font-medium">1.2GB/4GB</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center text-purple-600">
                  <Shield className="w-5 h-5 mr-2" />
                  Security
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Status</span>
                    <Badge className="bg-green-100 text-green-800 border-green-200">Secure</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Last Scan</span>
                    <span className="text-sm font-medium">2 hours ago</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Threats</span>
                    <span className="text-sm font-medium text-green-600">0 detected</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ComprehensiveAdminDashboard;