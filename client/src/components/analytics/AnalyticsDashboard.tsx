import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Target, 
  Download,
  Calendar,
  Award,
  Clock,
  Brain,
  Code,
  FileText
} from 'lucide-react';
import { AIEvaluationAPI } from '../../api/aiEvaluationApi';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';

interface AnalyticsData {
  totalAssessments: number;
  completedAssessments: number;
  averageScore: number;
  averageCRIScore: number;
  completionRate: number;
  assessmentsByType: Record<string, number>;
  scoreDistribution: Array<{ range: string; count: number }>;
  performanceTrends: Array<{ date: string; avgScore: number; count: number }>;
}

interface UserPerformanceMetrics {
  userId: string;
  totalAssessments: number;
  averageScore: number;
  bestScore: number;
  latestScore: number;
  criScore: number;
  percentileRank: number;
  improvementTrend: 'improving' | 'declining' | 'stable';
  strongAreas: string[];
  weakAreas: string[];
}

export const AnalyticsDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [userMetrics, setUserMetrics] = useState<UserPerformanceMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | undefined>();

  useEffect(() => {
    if (user) {
      loadAnalyticsData();
    }
  }, [user, dateRange]);

  const loadAnalyticsData = async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    try {
      const [analyticsResponse, metricsResponse] = await Promise.all([
        AIEvaluationAPI.getComprehensiveAnalytics(dateRange),
        AIEvaluationAPI.getUserPerformanceMetrics(user.id)
      ]);

      if (analyticsResponse.success && analyticsResponse.data) {
        setAnalytics(analyticsResponse.data);
      }

      if (metricsResponse.success && metricsResponse.data) {
        setUserMetrics(metricsResponse.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const exportAnalytics = async () => {
    try {
      const response = await AIEvaluationAPI.exportAnalytics(dateRange);
      if (response.success && response.data) {
        // Create and download CSV file
        const blob = new Blob([response.data], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error('Failed to export analytics:', err);
    }
  };

  const getAssessmentTypeIcon = (type: string) => {
    switch (type) {
      case 'mcq': return <FileText className="w-4 h-4" />;
      case 'coding': return <Code className="w-4 h-4" />;
      case 'scenario': return <Brain className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const getAssessmentTypeColor = (type: string) => {
    switch (type) {
      case 'mcq': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'coding': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'scenario': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining': return <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />;
      default: return <TrendingUp className="w-4 h-4 text-gray-500" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading analytics...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Analytics Dashboard
              </CardTitle>
              <p className="text-slate-600 dark:text-slate-400 mt-1">
                Comprehensive performance analytics and insights
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={exportAnalytics}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Button variant="outline" size="sm" onClick={loadAnalyticsData}>
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Overview Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.totalAssessments}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Assessments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <Award className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className={cn("text-2xl font-bold", getScoreColor(analytics.averageScore))}>
                    {analytics.averageScore}%
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Average Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className={cn("text-2xl font-bold", getScoreColor(analytics.averageCRIScore))}>
                    {analytics.averageCRIScore}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Average CRI Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.completionRate}%</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Completion Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="personal">Personal</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Assessment Types */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Assessment Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics && Object.entries(analytics.assessmentsByType).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-lg", getAssessmentTypeColor(type))}>
                          {getAssessmentTypeIcon(type)}
                        </div>
                        <span className="font-medium capitalize">{type}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{count}</p>
                        <p className="text-xs text-slate-500">
                          {analytics.totalAssessments > 0 ? Math.round((count / analytics.totalAssessments) * 100) : 0}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Score Distribution */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics && analytics.scoreDistribution.map((item) => (
                    <div key={item.range} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>{item.range}%</span>
                        <span className="font-medium">{item.count} assessments</span>
                      </div>
                      <Progress 
                        value={analytics.totalAssessments > 0 ? (item.count / analytics.totalAssessments) * 100 : 0} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {userMetrics && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg">Performance Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Total Assessments</span>
                      <span className="font-bold">{userMetrics.totalAssessments}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Average Score</span>
                      <span className={cn("font-bold", getScoreColor(userMetrics.averageScore))}>
                        {userMetrics.averageScore}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600 dark:text-slate-400">Best Score</span>
                      <span className={cn("font-bold", getScoreColor(userMetrics.bestScore))}>
                        {userMetrics.bestScore}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600 dark:text-slate-400">CRI Score</span>
                      <span className={cn("font-bold", getScoreColor(userMetrics.criScore))}>
                        {userMetrics.criScore}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg">Performance Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    {getTrendIcon(userMetrics.improvementTrend)}
                    <div>
                      <p className="font-medium capitalize">{userMetrics.improvementTrend}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {userMetrics.percentileRank}th percentile
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg">Areas Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-sm text-green-600 dark:text-green-400 mb-2">
                        Strong Areas
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {userMetrics.strongAreas.length > 0 ? (
                          userMetrics.strongAreas.map((area) => (
                            <Badge key={area} variant="outline" className="text-xs">
                              {area}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">No strong areas identified</span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-sm text-red-600 dark:text-red-400 mb-2">
                        Areas for Improvement
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {userMetrics.weakAreas.length > 0 ? (
                          userMetrics.weakAreas.map((area) => (
                            <Badge key={area} variant="outline" className="text-xs">
                              {area}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">No weak areas identified</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Daily performance over time
              </p>
            </CardHeader>
            <CardContent>
              {analytics && analytics.performanceTrends.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-7 gap-2 text-xs text-slate-500 mb-2">
                    <span>Date</span>
                    <span>Avg Score</span>
                    <span>Count</span>
                    <span className="col-span-4">Performance</span>
                  </div>
                  {analytics.performanceTrends.slice(-14).map((trend) => (
                    <div key={trend.date} className="grid grid-cols-7 gap-2 items-center text-sm">
                      <span className="text-xs">{new Date(trend.date).toLocaleDateString()}</span>
                      <span className={cn("font-medium", getScoreColor(trend.avgScore))}>
                        {trend.avgScore}%
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">{trend.count}</span>
                      <div className="col-span-4">
                        <Progress value={trend.avgScore} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">
                    No trend data available yet. Complete more assessments to see trends.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personal" className="space-y-6">
          {userMetrics ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Personal Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-brand mb-2">
                        {userMetrics.criScore}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Current CRI Score</p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Percentile Rank</span>
                        <Badge variant="outline">{userMetrics.percentileRank}th</Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress to 90th percentile</span>
                          <span>{Math.min(userMetrics.percentileRank, 90)}%</span>
                        </div>
                        <Progress value={Math.min(userMetrics.percentileRank, 90)} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Recent Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div>
                        <p className="font-medium">Latest Assessment</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Most recent score</p>
                      </div>
                      <div className={cn("text-2xl font-bold", getScoreColor(userMetrics.latestScore))}>
                        {userMetrics.latestScore}%
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div>
                        <p className="font-medium">Personal Best</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Highest score achieved</p>
                      </div>
                      <div className={cn("text-2xl font-bold", getScoreColor(userMetrics.bestScore))}>
                        {userMetrics.bestScore}%
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <div>
                        <p className="font-medium">Improvement Trend</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Performance direction</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getTrendIcon(userMetrics.improvementTrend)}
                        <span className="font-medium capitalize">{userMetrics.improvementTrend}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="glass-card">
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-600 dark:text-slate-400">
                  No personal metrics available. Complete an assessment to see your statistics.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboard;