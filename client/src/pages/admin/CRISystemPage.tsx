import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import CRIDashboard from '../../components/CRIDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Brain, Target, TrendingUp, Users, BarChart3, Settings, RefreshCw, Briefcase, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { criAnalyticsService, CRIAnalytics } from '../../services/criAnalyticsService';

const CRISystemPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<CRIAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await criAnalyticsService.getCRIAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading CRI analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadAnalytics();
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600 dark:text-slate-400">Loading CRI Analytics...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center">
              <Brain className="w-8 h-8 mr-3 text-blue-600" />
              CRI System Management
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Cognitive Reasoning Intelligence - Advanced Assessment System
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              <Brain className="w-3 h-3 mr-1" />
              AI-Powered
            </Badge>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh Data'}
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Configure CRI
            </Button>
          </div>
        </div>

        {/* CRI Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Total CRI Assessments
                  </p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {analytics?.totalAssessments.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    From {analytics?.totalUsers || 0} users
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Average CRI Score
                  </p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {analytics?.averageCRIScore || 0}%
                  </p>
                  <p className="text-sm text-blue-600 mt-1">
                    Based on {analytics?.totalAssessments || 0} assessments
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    High Performers
                  </p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {analytics?.highPerformers || 0}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">CRI Score &gt; 90%</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Active Users
                  </p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                    {analytics?.totalUsers || 0}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    Taking assessments
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Skill Performance Analytics */}
        {analytics?.skillDistribution && analytics.skillDistribution.length > 0 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2" />
                Skill Performance Analytics (Real Data)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {analytics.skillDistribution.slice(0, 6).map((skill, index) => (
                  <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-slate-900 dark:text-white">{skill.skill}</h4>
                      <Badge variant="outline">{skill.averageScore}%</Badge>
                    </div>
                    <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                      <div className="flex justify-between">
                        <span>Total Attempts:</span>
                        <span>{skill.totalAttempts}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Easy:</span>
                        <span>{skill.difficultyBreakdown.easy}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Medium:</span>
                        <span>{skill.difficultyBreakdown.medium}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Hard:</span>
                        <span>{skill.difficultyBreakdown.hard}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* CRI System Features */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Brain className="w-5 h-5 mr-2" />
              CRI System Features & Capabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Multi-Dimensional Assessment
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Evaluates cognitive abilities across multiple dimensions including logical reasoning, 
                  pattern recognition, and problem-solving skills.
                </p>
              </div>

              <div className="p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Adaptive Difficulty
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Dynamically adjusts question difficulty based on user performance to provide 
                  optimal challenge levels and accurate assessments.
                </p>
              </div>

              <div className="p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Real-time Analytics
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Provides instant feedback and detailed analytics on cognitive performance 
                  with actionable insights for improvement.
                </p>
              </div>

              <div className="p-6 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Progress Tracking
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Monitors cognitive development over time with detailed progress reports 
                  and improvement recommendations.
                </p>
              </div>

              <div className="p-6 bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Career Matching
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Matches cognitive profiles with suitable career paths and provides 
                  personalized recommendations for professional development.
                </p>
              </div>

              <div className="p-6 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 rounded-lg">
                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Customizable Framework
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Flexible assessment framework that can be customized for different 
                  industries, roles, and organizational requirements.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CRI Dashboard Component */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              CRI Performance Dashboard (Real Database Data)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Brain className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Dynamic CRI System Active
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                All scores and recommendations are calculated from real database performance data.
                No hardcoded values - everything is based on actual user assessments.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    Real-time Calculation
                  </h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    CRI scores calculated from user_progress table with actual correct/incorrect answers
                  </p>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                    Dynamic Career Matching
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Career recommendations based on actual skill performance and cognitive profile
                  </p>
                </div>
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                    Percentage-based Scoring
                  </h4>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    Raw scores converted to percentages for accurate performance assessment
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Career Recommendation Preview */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Briefcase className="w-5 h-5 mr-2" />
              Career Recommendation Engine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
                  How Career Recommendations Work:
                </h4>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Calculate raw CRI score from database (correct answers / total questions)</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Convert to percentage score for standardized comparison</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Analyze skill breakdown by technology (React, Python, AWS, etc.)</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Map skills to cognitive abilities (logical reasoning, problem solving)</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Match cognitive profile to career paths with salary ranges</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span>Provide improvement recommendations for career advancement</span>
                  </li>
                </ul>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <h5 className="font-medium text-slate-900 dark:text-white mb-2">Example Career Match</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Full Stack Developer</span>
                      <Badge className="bg-green-100 text-green-800 border-green-200">85% Match</Badge>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Based on React (90%), JavaScript (85%), Node.js (80%) performance
                    </div>
                    <div className="text-xs text-green-600">
                      Salary Range: $70,000 - $120,000
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <h5 className="font-medium text-slate-900 dark:text-white mb-2">Improvement Areas</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <AlertCircle className="w-4 h-4 text-orange-500 mr-2" />
                      <span className="text-slate-600 dark:text-slate-400">AWS Skills (60%)</span>
                    </div>
                    <div className="flex items-center">
                      <AlertCircle className="w-4 h-4 text-orange-500 mr-2" />
                      <span className="text-slate-600 dark:text-slate-400">Docker Knowledge (45%)</span>
                    </div>
                    <div className="text-xs text-orange-600 mt-2">
                      Improve these skills to unlock DevOps Engineer path
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default CRISystemPage;