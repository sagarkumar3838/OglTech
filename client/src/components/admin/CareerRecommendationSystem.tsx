import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import {
  Target,
  TrendingUp,
  Briefcase,
  DollarSign,
  Star,
  ArrowRight,
  Brain,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { criAnalyticsService, CRIScore, CareerRecommendation } from '../../services/criAnalyticsService';
import { useAuth } from '../../contexts/AuthContext';

interface CareerRecommendationSystemProps {
  userId?: string;
  showAllUsers?: boolean;
}

const CareerRecommendationSystem: React.FC<CareerRecommendationSystemProps> = ({
  userId,
  showAllUsers = false
}) => {
  const { user } = useAuth();
  const [criScore, setCriScore] = useState<CRIScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecommendation, setSelectedRecommendation] = useState<CareerRecommendation | null>(null);

  useEffect(() => {
    if (userId || user?.id) {
      loadUserCRIScore();
    }
  }, [userId, user?.id]);

  const loadUserCRIScore = async () => {
    try {
      setLoading(true);
      const targetUserId = userId || user?.id;
      if (!targetUserId) return;

      const score = await criAnalyticsService.calculateUserCRIScore(targetUserId);
      setCriScore(score);
    } catch (error) {
      console.error('Error loading CRI score:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMatchColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 bg-green-100 border-green-200';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const getMatchIcon = (percentage: number) => {
    if (percentage >= 80) return <CheckCircle className="w-4 h-4" />;
    return <AlertCircle className="w-4 h-4" />;
  };

  if (loading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-slate-600 dark:text-slate-400">Loading career recommendations...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!criScore || criScore.totalQuestions === 0) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Briefcase className="w-5 h-5 mr-2" />
            Career Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Brain className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              No Assessment Data Available
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Complete some skill assessments to get personalized career recommendations.
            </p>
            <Button>
              <Target className="w-4 h-4 mr-2" />
              Start Assessment
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* CRI Score Overview */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2" />
            CRI Score Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {criScore.percentageScore}%
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Overall CRI Score</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {criScore.correctAnswers}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Correct Answers</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 mb-1">
                {criScore.skillBreakdown.length}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Skills Assessed</div>
            </div>
            <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                {criScore.totalQuestions}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">Total Questions</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Career Recommendations */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Briefcase className="w-5 h-5 mr-2" />
            Career Recommendations Based on Your CRI Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          {criScore.careerRecommendations.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
                No Strong Career Matches Found
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Complete more assessments to improve your CRI score and unlock career recommendations.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {criScore.careerRecommendations.map((recommendation, index) => (
                <div
                  key={index}
                  className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  onClick={() => setSelectedRecommendation(recommendation)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="text-lg font-semibold text-slate-900 dark:text-white">
                          {recommendation.careerPath}
                        </h4>
                        <Badge className={getMatchColor(recommendation.matchPercentage)}>
                          {getMatchIcon(recommendation.matchPercentage)}
                          <span className="ml-1">{recommendation.matchPercentage}% Match</span>
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                        {recommendation.description}
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center text-green-600">
                          <DollarSign className="w-4 h-4 mr-1" />
                          {recommendation.salaryRange}
                        </div>
                        <div className="flex items-center text-blue-600">
                          <Star className="w-4 h-4 mr-1" />
                          {recommendation.requiredSkills.length} Skills Required
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-400 ml-4" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skill Breakdown */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Skill Performance Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {criScore.skillBreakdown.map((skill, index) => (
              <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-900 dark:text-white">{skill.skill}</h4>
                  <Badge variant="outline">{skill.percentage}%</Badge>
                </div>
                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Correct:</span>
                    <span>{skill.correctAnswers}/{skill.totalQuestions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Level:</span>
                    <Badge className={
                      skill.level === 'Easy' ? 'bg-green-100 text-green-800 border-green-200' :
                      skill.level === 'Medium' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                      'bg-red-100 text-red-800 border-red-200'
                    }>
                      {skill.level}
                    </Badge>
                  </div>
                </div>
                <Progress value={skill.percentage} className="h-2 mt-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cognitive Profile */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Cognitive Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { label: 'Logical Reasoning', value: criScore.cognitiveProfile.logicalReasoning },
              { label: 'Problem Solving', value: criScore.cognitiveProfile.problemSolving },
              { label: 'Pattern Recognition', value: criScore.cognitiveProfile.patternRecognition },
              { label: 'Analytical Thinking', value: criScore.cognitiveProfile.analyticalThinking },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-sm text-slate-600 dark:text-slate-400">{item.value}%</span>
                </div>
                <Progress value={item.value} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CareerRecommendationSystem;