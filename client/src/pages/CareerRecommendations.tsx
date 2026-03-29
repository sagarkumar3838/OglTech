import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { AdminLayout } from '../components/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CareerRecommendationService, 
  CareerRecommendation, 
  SkillGap 
} from '../services/careerRecommendationService';
import { CRIService, CRICalculation } from '../services/criService';
import { TechIcon } from '../utils/techIcons';
import { 
  Target, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  AlertTriangle,
  BookOpen,
  Briefcase,
  Star,
  ArrowRight,
  RefreshCw,
  Award
} from 'lucide-react';

const CareerRecommendations: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [criData, setCriData] = useState<CRICalculation | null>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadRecommendations();
    }
  }, [user]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      
      // Load CRI data
      const cri = await CRIService.getUserCRI();
      setCriData(cri);
      
      // Load career recommendations
      const recs = await CareerRecommendationService.generateRecommendations();
      setRecommendations(recs);
      
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculateCRI = async () => {
    try {
      setCalculating(true);
      
      // Recalculate CRI
      const newCri = await CRIService.calculateUserCRI();
      setCriData(newCri);
      
      // Regenerate recommendations
      const newRecs = await CareerRecommendationService.generateRecommendations();
      setRecommendations(newRecs);
      
    } catch (error) {
      console.error('Error recalculating CRI:', error);
      alert('Error recalculating recommendations. Please try again.');
    } finally {
      setCalculating(false);
    }
  };

  const handleSelectCareer = async (careerId: string) => {
    try {
      await CareerRecommendationService.saveCareerChoice(careerId);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error selecting career:', error);
      alert('Error saving career selection. Please try again.');
    }
  };

  const getReadinessColor = (level: string) => {
    switch (level) {
      case 'READY': return 'bg-green-100 text-green-800 border-green-200';
      case 'NEARLY_READY': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'NEEDS_DEVELOPMENT': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getReadinessIcon = (level: string) => {
    switch (level) {
      case 'READY': return <CheckCircle className="w-4 h-4" />;
      case 'NEARLY_READY': return <Clock className="w-4 h-4" />;
      case 'NEEDS_DEVELOPMENT': return <AlertTriangle className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const getGapSeverityColor = (severity: string) => {
    switch (severity) {
      case 'LOW': return 'bg-green-100 text-green-700';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-700';
      case 'HIGH': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Analyzing your skills and generating recommendations...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Career Recommendations
            </h1>
            <p className="text-gray-600">
              Based on your Career Readiness Index (CRI) and skill assessments
            </p>
          </div>
          <Button
            onClick={handleRecalculateCRI}
            disabled={calculating}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${calculating ? 'animate-spin' : ''}`} />
            {calculating ? 'Recalculating...' : 'Refresh Recommendations'}
          </Button>
        </div>

        {/* CRI Summary */}
        {criData && (
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900">
                <Award className="w-5 h-5" />
                Your Career Readiness Index (CRI)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-blue-600 mb-2">
                    {Math.round(criData.final_cri)}
                  </div>
                  <p className="text-sm text-blue-800">Final CRI Score</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-blue-600 mb-2">
                    {Math.round(criData.confidence_percentage)}%
                  </div>
                  <p className="text-sm text-blue-800">Confidence Level</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-semibold text-blue-600 mb-2">
                    {Math.round(criData.assessment_integrity)}%
                  </div>
                  <p className="text-sm text-blue-800">Assessment Integrity</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recommendations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {recommendations.map((recommendation, index) => (
            <Card 
              key={recommendation.career_id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedCareer === recommendation.career_id 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : 'hover:shadow-md'
              } ${index === 0 ? 'ring-2 ring-green-500 bg-green-50' : ''}`}
              onClick={() => setSelectedCareer(recommendation.career_id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg font-bold text-gray-900">
                        {recommendation.career_name}
                      </CardTitle>
                      {index === 0 && (
                        <Badge className="bg-green-100 text-green-700 border-green-200">
                          <Star className="w-3 h-3 mr-1" />
                          Top Match
                        </Badge>
                      )}
                    </div>
                    <Badge className={`${getReadinessColor(recommendation.readiness_level)} border`}>
                      {getReadinessIcon(recommendation.readiness_level)}
                      <span className="ml-1">
                        {recommendation.readiness_level.replace('_', ' ')}
                      </span>
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {recommendation.match_percentage}%
                    </div>
                    <p className="text-xs text-gray-600">Match</p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Description */}
                <p className="text-sm text-gray-600 line-clamp-2">
                  {recommendation.career_description}
                </p>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600">
                      {recommendation.estimated_time_to_ready}mo to ready
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-green-600">
                      {recommendation.job_market_demand}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span className="text-gray-600 text-xs">
                      {recommendation.salary_range}
                    </span>
                  </div>
                </div>

                {/* Skill Gaps Summary */}
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2">
                    Skill Gaps ({recommendation.skill_gaps.length}):
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {recommendation.skill_gaps.slice(0, 3).map((gap, gapIndex) => (
                      <Badge 
                        key={gapIndex}
                        className={`text-xs ${getGapSeverityColor(gap.gap_severity)}`}
                      >
                        {gap.skill_name}
                      </Badge>
                    ))}
                    {recommendation.skill_gaps.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{recommendation.skill_gaps.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Career Readiness</span>
                    <span>{recommendation.match_percentage}%</span>
                  </div>
                  <Progress value={recommendation.match_percentage} className="h-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Selected Career Details */}
        {selectedCareer && (
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-900">
                <Briefcase className="w-5 h-5" />
                Career Details & Action Plan
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const career = recommendations.find(r => r.career_id === selectedCareer);
                if (!career) return null;

                return (
                  <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="skills">Skills</TabsTrigger>
                      <TabsTrigger value="gaps">Skill Gaps</TabsTrigger>
                      <TabsTrigger value="plan">Action Plan</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                      <div>
                        <h3 className="font-bold text-lg text-blue-900 mb-2">
                          {career.career_name}
                        </h3>
                        <p className="text-blue-800 mb-4">
                          {career.career_description}
                        </p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">
                              {career.match_percentage}%
                            </div>
                            <p className="text-xs text-gray-600">Match Score</p>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-lg font-semibold text-blue-600">
                              {career.estimated_time_to_ready}mo
                            </div>
                            <p className="text-xs text-gray-600">Time to Ready</p>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-sm font-semibold text-green-600">
                              {career.job_market_demand}
                            </div>
                            <p className="text-xs text-gray-600">Market Demand</p>
                          </div>
                          <div className="text-center p-3 bg-white rounded-lg">
                            <div className="text-xs font-semibold text-green-600">
                              {career.salary_range}
                            </div>
                            <p className="text-xs text-gray-600">Salary Range</p>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="skills" className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-3">
                          Required Skills
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {career.required_skills.map((skill, index) => (
                            <div key={index} className="flex items-center gap-2 p-2 bg-white rounded">
                              <TechIcon name={skill.toLowerCase()} size={20} />
                              <span className="text-blue-800">{skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="gaps" className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-3">
                          Skill Gaps to Address
                        </h4>
                        <div className="space-y-3">
                          {career.skill_gaps.map((gap, index) => (
                            <div key={index} className="p-3 bg-white rounded-lg border">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <TechIcon name={gap.skill_name.toLowerCase()} size={20} />
                                  <span className="font-semibold">{gap.skill_name}</span>
                                </div>
                                <Badge className={getGapSeverityColor(gap.gap_severity)}>
                                  {gap.gap_severity}
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-600 mb-2">
                                Current: {gap.current_level} → Required: {gap.required_level}
                              </div>
                              <div className="text-xs text-gray-600">
                                <strong>Recommendations:</strong>
                                <ul className="list-disc list-inside mt-1">
                                  {gap.recommended_actions.map((action, actionIndex) => (
                                    <li key={actionIndex}>{action}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="plan" className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-blue-900 mb-3">
                          Recommended Next Steps
                        </h4>
                        <div className="space-y-2">
                          {career.recommended_next_steps.map((step, index) => (
                            <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                {index + 1}
                              </div>
                              <span className="text-blue-800">{step}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-6 pt-4 border-t border-blue-200">
                          <Button
                            onClick={() => handleSelectCareer(career.career_id)}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            <div className="flex items-center gap-2">
                              Choose This Career Path
                              <ArrowRight className="w-4 h-4" />
                            </div>
                          </Button>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                );
              })()}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 pt-6">
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
          >
            View Dashboard
          </Button>
          <Button
            onClick={() => navigate('/practice')}
            className="flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            Continue Learning
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CareerRecommendations;