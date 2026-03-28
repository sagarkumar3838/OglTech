import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { AdminLayout } from '../components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Icon } from '../utils/iconManager';
import { TechIcon } from '../utils/techIcons';

interface AnalyticsData {
  totalTests: number;
  averageScore: number;
  skillsCount: number;
  bestSkill: string;
  recentTrend: 'up' | 'down' | 'stable';
  skillBreakdown: Array<{
    skill: string;
    averageScore: number;
    testsCount: number;
  }>;
}

const AdvancedAnalytics = () => {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAnalyticsData();
    }
  }, [user]);

  const loadAnalyticsData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Load test data
      const { data: scorecardsData } = await supabase
        .from('scorecards')
        .select('*')
        .eq('user_id', user.id);

      const { data: practiceData } = await supabase
        .from('practice_results')
        .select('*')
        .eq('user_id', user.id);

      const allTests = [
        ...(scorecardsData || []).map(s => ({ ...s, score: s.overall_score })),
        ...(practiceData || []).map(p => ({ ...p, score: p.percentage }))
      ];

      if (allTests.length === 0) {
        setAnalyticsData(null);
        setIsLoading(false);
        return;
      }

      // Process skill breakdown
      const skillMap = new Map<string, { scores: number[], count: number }>();
      
      allTests.forEach(test => {
        const skill = test.skill;
        if (!skillMap.has(skill)) {
          skillMap.set(skill, { scores: [], count: 0 });
        }
        skillMap.get(skill)!.scores.push(test.score);
        skillMap.get(skill)!.count++;
      });

      const skillBreakdown = Array.from(skillMap.entries())
        .map(([skill, data]) => ({
          skill,
          averageScore: Math.round(data.scores.reduce((sum, score) => sum + score, 0) / data.scores.length),
          testsCount: data.count
        }))
        .sort((a, b) => b.averageScore - a.averageScore);

      // Calculate overall stats
      const totalTests = allTests.length;
      const averageScore = Math.round(allTests.reduce((sum, test) => sum + test.score, 0) / totalTests);
      const skillsCount = skillMap.size;
      const bestSkill = skillBreakdown[0]?.skill || 'None';

      // Calculate trend (simple version)
      const recentTests = allTests.slice(-5);
      const olderTests = allTests.slice(0, 5);
      const recentAvg = recentTests.reduce((sum, test) => sum + test.score, 0) / recentTests.length;
      const olderAvg = olderTests.reduce((sum, test) => sum + test.score, 0) / olderTests.length;
      
      let recentTrend: 'up' | 'down' | 'stable' = 'stable';
      if (recentAvg > olderAvg + 5) recentTrend = 'up';
      else if (recentAvg < olderAvg - 5) recentTrend = 'down';

      setAnalyticsData({
        totalTests,
        averageScore,
        skillsCount,
        bestSkill,
        recentTrend,
        skillBreakdown
      });

    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Icon name="loading" size={32} className="animate-spin text-blue-500" />
        </div>
      </AdminLayout>
    );
  }

  if (!analyticsData) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <Icon name="chart" size={64} className="text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Analytics Data</h2>
          <p className="text-gray-600 mb-6 text-center">
            Take some tests to see your detailed analytics
          </p>
          <Button onClick={() => window.location.href = '/practice'}>
            Start Testing
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6 p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Advanced Analytics</h1>
          <p className="text-gray-600">Deep insights into your learning journey</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {analyticsData.totalTests}
            </div>
            <div className="text-gray-600">Total Tests</div>
          </Card>
          
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {analyticsData.averageScore}%
            </div>
            <div className="text-gray-600">Average Score</div>
          </Card>
          
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {analyticsData.skillsCount}
            </div>
            <div className="text-gray-600">Skills Tested</div>
          </Card>
          
          <Card className="p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              {analyticsData.recentTrend === 'up' && (
                <Icon name="trending-up" size={32} className="text-green-600" />
              )}
              {analyticsData.recentTrend === 'down' && (
                <Icon name="trending-down" size={32} className="text-red-600" />
              )}
              {analyticsData.recentTrend === 'stable' && (
                <Icon name="minus" size={32} className="text-gray-600" />
              )}
            </div>
            <div className="text-gray-600">Recent Trend</div>
          </Card>
        </div>

        {/* Best Skill Highlight */}
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            🏆 Your Strongest Skill
          </h2>
          <div className="flex items-center gap-4">
            <TechIcon name={analyticsData.bestSkill.toLowerCase()} size={48} />
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{analyticsData.bestSkill}</h3>
              <p className="text-gray-600">
                Your highest performing skill with {analyticsData.skillBreakdown[0]?.averageScore}% average
              </p>
            </div>
          </div>
        </Card>

        {/* Skill Breakdown */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-6">Skill Performance Breakdown</h2>
          <div className="space-y-4">
            {analyticsData.skillBreakdown.map((skill, index) => (
              <div key={skill.skill} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-gray-400">#{index + 1}</div>
                  <TechIcon name={skill.skill.toLowerCase()} size={32} />
                  <div>
                    <h3 className="font-semibold text-gray-900">{skill.skill}</h3>
                    <p className="text-sm text-gray-600">{skill.testsCount} tests taken</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">{skill.averageScore}%</div>
                  <div className="w-32">
                    <Progress value={skill.averageScore} className="h-2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Insights */}
        <Card className="p-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            💡 AI Insights
          </h2>
          <div className="space-y-3">
            {analyticsData.recentTrend === 'up' && (
              <div className="p-3 bg-white rounded-lg border border-green-200">
                📈 Great job! Your recent performance is trending upward. Keep up the excellent work!
              </div>
            )}
            {analyticsData.averageScore >= 80 && (
              <div className="p-3 bg-white rounded-lg border border-blue-200">
                ⭐ You're performing exceptionally well with an {analyticsData.averageScore}% average score!
              </div>
            )}
            {analyticsData.skillsCount >= 5 && (
              <div className="p-3 bg-white rounded-lg border border-purple-200">
                🌟 You're well-rounded! You've tested {analyticsData.skillsCount} different skills.
              </div>
            )}
            <div className="p-3 bg-white rounded-lg border border-orange-200">
              🎯 Focus on improving your weaker skills to become more well-rounded.
            </div>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdvancedAnalytics;