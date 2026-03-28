// ============================================================================
// ADMIN CRI DASHBOARD COMPONENT
// ============================================================================
// Comprehensive admin dashboard for viewing all user CRI data and analytics

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Users, 
  TrendingUp, 
  Award, 
  BarChart3,
  Download,
  RefreshCw,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { AdminDashboardService, AdminUserOverview } from '../services/adminDashboardService';
import { cn } from '../lib/utils';

interface AdminCRIDashboardProps {
  className?: string;
}

export const AdminCRIDashboard: React.FC<AdminCRIDashboardProps> = ({ className }) => {
  // State management
  const [users, setUsers] = useState<AdminUserOverview[]>([]);
  const [systemMetrics, setSystemMetrics] = useState<any>(null);
  const [questionAnalytics, setQuestionAnalytics] = useState<any[]>([]);
  const [aiStats, setAIStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userDetails, setUserDetails] = useState<any>(null);

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [usersData, metricsData, questionsData, aiStatsData] = await Promise.all([
        AdminDashboardService.getUserOverview(),
        AdminDashboardService.getSystemMetrics(),
        AdminDashboardService.getQuestionAnalytics(),
        AdminDashboardService.getAIEvaluationStats()
      ]);

      setUsers(usersData);
      setSystemMetrics(metricsData);
      setQuestionAnalytics(questionsData);
      setAIStats(aiStatsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserDetails = async (userId: string) => {
    try {
      const details = await AdminDashboardService.getUserDetails(userId);
      setUserDetails(details);
      setSelectedUser(userId);
    } catch (error) {
      console.error('Failed to load user details:', error);
    }
  };

  const exportData = async (format: 'csv' | 'json') => {
    try {
      const data = await AdminDashboardService.exportUserData(format);
      const blob = new Blob([data], { 
        type: format === 'csv' ? 'text/csv' : 'application/json' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cri-data.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export data:', error);
    }
  };

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center h-96", className)}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold">{systemMetrics?.total_users || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Active Users (30d)</p>
                <p className="text-2xl font-bold">{systemMetrics?.active_users_30d || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Total Assessments</p>
                <p className="text-2xl font-bold">{systemMetrics?.total_assessments || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Avg CRI Score</p>
                <p className="text-2xl font-bold">
                  {users.length ? Math.round(users.reduce((sum, u) => sum + (u.final_cri || 0), 0) / users.length) : 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      {/* Main dashboard tabs */}
      <Tabs defaultValue="users" className="w-full">
        <div className="flex justify-between items-center mb-4">
          <TabsList className="grid w-full max-w-md grid-cols-4">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
            <TabsTrigger value="ai">AI Stats</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2">
            <Button onClick={() => exportData('csv')} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={() => exportData('json')} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export JSON
            </Button>
            <Button onClick={loadDashboardData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>User Performance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">User</th>
                      <th className="text-left p-2">MCQ Score</th>
                      <th className="text-left p-2">Coding Score</th>
                      <th className="text-left p-2">Scenario Score</th>
                      <th className="text-left p-2">Final CRI</th>
                      <th className="text-left p-2">Level</th>
                      <th className="text-left p-2">Qualified</th>
                      <th className="text-left p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.user_id} className="border-b hover:bg-gray-50">
                        <td className="p-2">
                          <div>
                            <div className="font-medium">{user.display_name || 'Unknown'}</div>
                            <div className="text-xs text-gray-500">{user.email}</div>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <span>{Math.round(user.mcq_avg_score || 0)}%</span>
                            <div className="w-16 h-2 bg-gray-200 rounded">
                              <div 
                                className="h-full bg-blue-500 rounded"
                                style={{ width: `${user.mcq_avg_score || 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <span>{Math.round(user.coding_avg_score || 0)}%</span>
                            <div className="w-16 h-2 bg-gray-200 rounded">
                              <div 
                                className="h-full bg-green-500 rounded"
                                style={{ width: `${user.coding_avg_score || 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <span>{Math.round(user.scenario_avg_score || 0)}%</span>
                            <div className="w-16 h-2 bg-gray-200 rounded">
                              <div 
                                className="h-full bg-purple-500 rounded"
                                style={{ width: `${user.scenario_avg_score || 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-2">
                          <Badge variant={user.final_cri >= 70 ? "default" : "secondary"}>
                            {Math.round(user.final_cri || 0)}
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge className={cn(
                            user.career_readiness_level === 'Expert' ? 'bg-green-100 text-green-800' :
                            user.career_readiness_level === 'Advanced' ? 'bg-blue-100 text-blue-800' :
                            user.career_readiness_level === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          )}>
                            {user.career_readiness_level || 'Unknown'}
                          </Badge>
                        </td>
                        <td className="p-2">
                          {user.qualified_for_career ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                        </td>
                        <td className="p-2">
                          <Button 
                            onClick={() => loadUserDetails(user.user_id)}
                            variant="outline" 
                            size="sm"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CRI Distribution */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>CRI Level Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {systemMetrics?.cri_distribution?.map((item: any) => (
                    <div key={item.level} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{item.level}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded">
                          <div 
                            className="h-full bg-brand rounded"
                            style={{ 
                              width: `${(item.count / Math.max(...systemMetrics.cri_distribution.map((d: any) => d.count))) * 100}%` 
                            }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">{item.count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Top Skills */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Most Attempted Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {systemMetrics?.top_skills?.slice(0, 8).map((skill: any) => (
                    <div key={skill.skill} className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">{skill.skill}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded">
                          <div 
                            className="h-full bg-green-500 rounded"
                            style={{ 
                              width: `${(skill.attempts / Math.max(...systemMetrics.top_skills.map((s: any) => s.attempts))) * 100}%` 
                            }}
                          />
                        </div>
                        <span className="text-sm text-gray-600">{skill.attempts}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Questions Tab */}
        <TabsContent value="questions" className="space-y-4">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Question Performance Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Type</th>
                      <th className="text-left p-2">Skill</th>
                      <th className="text-left p-2">Level</th>
                      <th className="text-left p-2">Attempts</th>
                      <th className="text-left p-2">Avg Score</th>
                      <th className="text-left p-2">Success Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {questionAnalytics.slice(0, 20).map((question, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="p-2">
                          <Badge variant={
                            question.question_type === 'mcq' ? 'default' :
                            question.question_type === 'coding' ? 'secondary' :
                            'outline'
                          }>
                            {question.question_type.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="p-2 capitalize">{question.skill_name}</td>
                        <td className="p-2 capitalize">{question.level}</td>
                        <td className="p-2">{question.total_attempts}</td>
                        <td className="p-2">{Math.round(question.avg_score || 0)}%</td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <span>{Math.round(question.success_rate || 0)}%</span>
                            <div className="w-16 h-2 bg-gray-200 rounded">
                              <div 
                                className="h-full bg-brand rounded"
                                style={{ width: `${question.success_rate || 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Stats Tab */}
        <TabsContent value="ai" className="space-y-4">
          {aiStats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="glass-card">
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{aiStats.total_evaluations}</p>
                    <p className="text-sm text-gray-600">Total AI Evaluations</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{Math.round(aiStats.success_rate)}%</p>
                    <p className="text-sm text-gray-600">Success Rate</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">${aiStats.total_cost?.toFixed(2)}</p>
                    <p className="text-sm text-gray-600">Total Cost</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* User Details Modal/Sidebar would go here */}
      {selectedUser && userDetails && (
        <Card className="glass-card mt-6">
          <CardHeader>
            <CardTitle>User Details: {userDetails.user_info?.display_name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h4 className="font-semibold mb-2">MCQ Performance</h4>
                <p>Questions: {userDetails.mcq_performance?.length || 0}</p>
                <p>Accuracy: {userDetails.mcq_performance?.length ? 
                  Math.round((userDetails.mcq_performance.filter((q: any) => q.is_correct).length / userDetails.mcq_performance.length) * 100) : 0}%</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Coding Performance</h4>
                <p>Submissions: {userDetails.coding_performance?.length || 0}</p>
                <p>Solved: {userDetails.coding_performance?.filter((s: any) => s.is_correct).length || 0}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Scenario Performance</h4>
                <p>Submissions: {userDetails.scenario_performance?.length || 0}</p>
                <p>Avg Score: {userDetails.scenario_performance?.length ? 
                  Math.round(userDetails.scenario_performance.reduce((sum: number, s: any) => sum + s.final_score, 0) / userDetails.scenario_performance.length) : 0}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminCRIDashboard;