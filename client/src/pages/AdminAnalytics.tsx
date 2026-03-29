import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { supabase } from '../config/supabase';
import { 
  Users, 
  Target, 
  TrendingUp, 
  Award, 
  BookOpen, 
  Briefcase,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalAssessments: number;
  avgCRIScore: number;
  completionRate: number;
  topSkills: Array<{ skill: string; count: number }>;
  careerDistribution: Array<{ career: string; count: number }>;
  userProgress: Array<{ stage: string; count: number }>;
}

interface UserAnalytics {
  user_id: string;
  email: string;
  display_name: string;
  career_name: string;
  cri_score: number;
  assessments_taken: number;
  last_activity: string;
  completion_status: string;
}

const AdminAnalytics: React.FC = () => {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalAssessments: 0,
    avgCRIScore: 0,
    completionRate: 0,
    topSkills: [],
    careerDistribution: [],
    userProgress: []
  });
  const [userAnalytics, setUserAnalytics] = useState<UserAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      // Load basic stats
      const [usersResult, scorecardsResult, criResult] = await Promise.all([
        supabase.from('user_profiles').select('*'),
        supabase.from('scorecards').select('*'),
        supabase.from('cri_calculations').select('*')
      ]);

      // Calculate stats
      const totalUsers = usersResult.data?.length || 0;
      const totalAssessments = scorecardsResult.data?.length || 0;
      const avgCRIScore = criResult.data?.length > 0 
        ? criResult.data.reduce((sum, cri) => sum + cri.final_cri, 0) / criResult.data.length 
        : 0;

      // Calculate active users (users with activity in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const activeUsers = scorecardsResult.data?.filter(
        scorecard => new Date(scorecard.created_at) > thirtyDaysAgo
      ).length || 0;

      // Calculate top skills
      const skillCounts = new Map<string, number>();
      scorecardsResult.data?.forEach(scorecard => {
        const skill = scorecard.skill_name;
        skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
      });
      const topSkills = Array.from(skillCounts.entries())
        .map(([skill, count]) => ({ skill, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Calculate career distribution
      const careerCounts = new Map<string, number>();
      usersResult.data?.forEach(user => {
        if (user.career_id) {
          // You'd need to join with careers table to get career names
          careerCounts.set(user.career_id, (careerCounts.get(user.career_id) || 0) + 1);
        }
      });
      const careerDistribution = Array.from(careerCounts.entries())
        .map(([career, count]) => ({ career, count }))
        .sort((a, b) => b.count - a.count);

      // Calculate user progress stages
      const progressStages = [
        { stage: 'Profile Complete', count: usersResult.data?.filter(u => u.display_name).length || 0 },
        { stage: 'Career Selected', count: usersResult.data?.filter(u => u.career_id).length || 0 },
        { stage: 'Assessments Taken', count: new Set(scorecardsResult.data?.map(s => s.user_id)).size },
        { stage: 'CRI Calculated', count: new Set(criResult.data?.map(c => c.user_id)).size }
      ];

      setStats({
        totalUsers,
        activeUsers,
        totalAssessments,
        avgCRIScore: Math.round(avgCRIScore),
        completionRate: totalUsers > 0 ? Math.round((progressStages[3].count / totalUsers) * 100) : 0,
        topSkills,
        careerDistribution,
        userProgress: progressStages
      });

      // Load detailed user analytics
      await loadUserAnalytics();

    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserAnalytics = async () => {
    try {
      // This would be a complex query joining multiple tables
      // For now, we'll use a simplified version
      const { data: users } = await supabase
        .from('user_profiles')
        .select(`
          user_id,
          display_name,
          career_id,
          created_at
        `);

      if (!users) return;

      const analytics: UserAnalytics[] = [];
      
      for (const user of users) {
        // Get user's email from auth.users (if accessible)
        const email = `user-${user.user_id.slice(0, 8)}@example.com`; // Placeholder
        
        // Get user's scorecards
        const { data: scorecards } = await supabase
          .from('scorecards')
          .select('*')
          .eq('user_id', user.user_id);

        // Get user's CRI
        const { data: cri } = await supabase
          .from('cri_calculations')
          .select('final_cri')
          .eq('user_id', user.user_id)
          .order('created_at', { ascending: false })
          .limit(1);

        // Determine completion status
        let completionStatus = 'Profile Created';
        if (user.career_id) completionStatus = 'Career Selected';
        if (scorecards && scorecards.length > 0) completionStatus = 'Assessments Taken';
        if (cri && cri.length > 0) completionStatus = 'CRI Calculated';

        analytics.push({
          user_id: user.user_id,
          email,
          display_name: user.display_name || 'Anonymous User',
          career_name: user.career_id || 'Not Selected',
          cri_score: cri?.[0]?.final_cri || 0,
          assessments_taken: scorecards?.length || 0,
          last_activity: scorecards?.[0]?.created_at || user.created_at,
          completion_status: completionStatus
        });
      }

      setUserAnalytics(analytics);
    } catch (error) {
      console.error('Error loading user analytics:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CRI Calculated': return 'bg-green-100 text-green-800';
      case 'Assessments Taken': return 'bg-blue-100 text-blue-800';
      case 'Career Selected': return 'bg-yellow-100 text-yellow-800';
      case 'Profile Created': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            System Analytics
          </h1>
          <p className="text-gray-600">
            Comprehensive overview of user engagement and system performance
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.activeUsers}</p>
                </div>
                <Activity className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Assessments</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalAssessments}</p>
                </div>
                <Target className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg CRI Score</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.avgCRIScore}</p>
                </div>
                <Award className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="careers">Careers</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* User Progress Funnel */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  User Journey Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.userProgress.map((stage, index) => {
                    const percentage = stats.totalUsers > 0 ? (stage.count / stats.totalUsers) * 100 : 0;
                    return (
                      <div key={stage.stage}>
                        <div className="flex justify-between text-sm font-medium text-gray-700 mb-1">
                          <span>{stage.stage}</span>
                          <span>{stage.count} users ({Math.round(percentage)}%)</span>
                        </div>
                        <Progress value={percentage} className="h-3" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Top Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Most Popular Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.topSkills.slice(0, 8).map((skill, index) => (
                    <div key={skill.skill} className="flex items-center justify-between">
                      <span className="font-medium">{skill.skill}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ 
                              width: `${(skill.count / (stats.topSkills[0]?.count || 1)) * 100}%` 
                            }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-12 text-right">
                          {skill.count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  User Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">User</th>
                        <th className="text-left p-2">Career</th>
                        <th className="text-left p-2">CRI Score</th>
                        <th className="text-left p-2">Assessments</th>
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userAnalytics.slice(0, 20).map((user) => (
                        <tr key={user.user_id} className="border-b hover:bg-gray-50">
                          <td className="p-2">
                            <div>
                              <div className="font-medium">{user.display_name}</div>
                              <div className="text-xs text-gray-500">{user.email}</div>
                            </div>
                          </td>
                          <td className="p-2">{user.career_name}</td>
                          <td className="p-2">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{user.cri_score}</span>
                              {user.cri_score > 0 && (
                                <div className="w-16 bg-gray-200 rounded-full h-1">
                                  <div 
                                    className="bg-blue-600 h-1 rounded-full" 
                                    style={{ width: `${user.cri_score}%` }}
                                  ></div>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-2">{user.assessments_taken}</td>
                          <td className="p-2">
                            <Badge className={getStatusColor(user.completion_status)}>
                              {user.completion_status}
                            </Badge>
                          </td>
                          <td className="p-2 text-xs text-gray-500">
                            {new Date(user.last_activity).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Skill Assessment Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {stats.topSkills.map((skill, index) => (
                    <div key={skill.skill} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{skill.skill}</h3>
                        <Badge variant="outline">{skill.count} assessments</Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        Rank #{index + 1} most popular skill
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="careers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Career Path Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.careerDistribution.map((career, index) => (
                    <div key={career.career} className="flex items-center justify-between p-3 border rounded">
                      <span className="font-medium">{career.career}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">{career.count} users</span>
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ 
                              width: `${(career.count / (stats.careerDistribution[0]?.count || 1)) * 100}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;