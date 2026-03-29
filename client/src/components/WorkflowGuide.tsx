import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  User, 
  Target, 
  BookOpen, 
  TrendingUp, 
  CheckCircle, 
  ArrowRight,
  Clock,
  Star,
  Award
} from 'lucide-react';

interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: React.ReactNode;
  completed: boolean;
  current: boolean;
}

interface UserProgress {
  onboarding_completed: boolean;
  career_selected: boolean;
  has_assessments: boolean;
  has_cri_calculation: boolean;
}

const WorkflowGuide: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [userProgress, setUserProgress] = useState<UserProgress>({
    onboarding_completed: false,
    career_selected: false,
    has_assessments: false,
    has_cri_calculation: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadUserProgress();
    }
  }, [user, location.pathname]);

  const loadUserProgress = async () => {
    try {
      setLoading(true);

      // Check user profile
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      // Check user assessments
      const { data: scorecards } = await supabase
        .from('scorecards')
        .select('id')
        .eq('user_id', user?.id)
        .limit(1);

      // Check if user has CRI calculation
      const { data: criCalculation } = await supabase
        .from('cri_calculations')
        .select('id')
        .eq('user_id', user?.id)
        .limit(1);

      setUserProgress({
        onboarding_completed: profile?.onboarding_completed || false,
        career_selected: !!profile?.career_id,
        has_assessments: (scorecards?.length || 0) > 0,
        has_cri_calculation: (criCalculation?.length || 0) > 0
      });

    } catch (error) {
      console.error('Error loading user progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWorkflowSteps = (): WorkflowStep[] => {
    const currentPath = location.pathname;

    return [
      {
        id: 'login',
        title: 'Account Setup',
        description: 'Create your account and sign in',
        route: '/login',
        icon: <User className="w-5 h-5" />,
        completed: !!user,
        current: currentPath === '/login' || currentPath === '/aws-login'
      },
      {
        id: 'onboarding',
        title: 'Personal Setup',
        description: 'Tell us about your background and goals',
        route: '/onboarding',
        icon: <Target className="w-5 h-5" />,
        completed: userProgress.onboarding_completed,
        current: currentPath === '/onboarding'
      },
      {
        id: 'career-selection',
        title: 'Career Path',
        description: 'Choose your target career path',
        route: '/career-selection',
        icon: <BookOpen className="w-5 h-5" />,
        completed: userProgress.career_selected,
        current: currentPath === '/career-selection'
      },
      {
        id: 'assessments',
        title: 'Skill Assessment',
        description: 'Take assessments to evaluate your skills',
        route: '/practice',
        icon: <Award className="w-5 h-5" />,
        completed: userProgress.has_assessments,
        current: currentPath === '/practice' || currentPath === '/evaluation'
      },
      {
        id: 'cri-calculation',
        title: 'CRI Analysis',
        description: 'Get your Career Readiness Index',
        route: '/career-recommendations',
        icon: <TrendingUp className="w-5 h-5" />,
        completed: userProgress.has_cri_calculation,
        current: currentPath === '/career-recommendations'
      },
      {
        id: 'dashboard',
        title: 'Dashboard',
        description: 'View your progress and recommendations',
        route: '/dashboard',
        icon: <Star className="w-5 h-5" />,
        completed: userProgress.has_cri_calculation,
        current: currentPath === '/dashboard'
      }
    ];
  };

  const getNextStep = (): WorkflowStep | null => {
    const steps = getWorkflowSteps();
    return steps.find(step => !step.completed) || null;
  };

  const getCompletionPercentage = (): number => {
    const steps = getWorkflowSteps();
    const completedSteps = steps.filter(step => step.completed).length;
    return Math.round((completedSteps / steps.length) * 100);
  };

  const handleStepClick = (step: WorkflowStep) => {
    // Only allow navigation to completed steps or the next step
    const steps = getWorkflowSteps();
    const currentStepIndex = steps.findIndex(s => s.current);
    const clickedStepIndex = steps.findIndex(s => s.id === step.id);
    
    if (step.completed || clickedStepIndex <= currentStepIndex + 1) {
      navigate(step.route);
    }
  };

  const handleContinue = () => {
    const nextStep = getNextStep();
    if (nextStep) {
      navigate(nextStep.route);
    }
  };

  if (loading) {
    return (
      <Card className="glass-card border-white/10">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-white/20 rounded w-3/4"></div>
            <div className="h-2 bg-white/20 rounded"></div>
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-white/10 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const steps = getWorkflowSteps();
  const nextStep = getNextStep();
  const completionPercentage = getCompletionPercentage();

  return (
    <Card className="glass-card border-white/10">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Your Journey Progress
            </h3>
            <p className="text-gray-400 text-sm">
              Complete all steps to unlock your full potential
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-purple-400">
              {completionPercentage}%
            </div>
            <p className="text-xs text-gray-400">Complete</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <Progress value={completionPercentage} className="h-2" />
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div
              key={step.id}
              onClick={() => handleStepClick(step)}
              className={`flex items-center gap-4 p-3 rounded-lg transition-all cursor-pointer ${
                step.current
                  ? 'bg-purple-500/20 border border-purple-500/50'
                  : step.completed
                  ? 'bg-green-500/10 border border-green-500/30 hover:bg-green-500/20'
                  : 'bg-white/5 border border-white/10 hover:bg-white/10'
              } ${
                !step.completed && !step.current && index > 0 && !steps[index - 1].completed
                  ? 'opacity-50 cursor-not-allowed'
                  : ''
              }`}
            >
              {/* Step Icon */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step.completed
                  ? 'bg-green-500 text-white'
                  : step.current
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/10 text-gray-400'
              }`}>
                {step.completed ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  step.icon
                )}
              </div>

              {/* Step Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className={`font-medium ${
                    step.current ? 'text-purple-300' : 'text-white'
                  }`}>
                    {step.title}
                  </h4>
                  {step.current && (
                    <Badge className="bg-purple-500 text-white text-xs">
                      Current
                    </Badge>
                  )}
                  {step.completed && (
                    <Badge className="bg-green-500 text-white text-xs">
                      Complete
                    </Badge>
                  )}
                </div>
                <p className="text-gray-400 text-sm">
                  {step.description}
                </p>
              </div>

              {/* Arrow */}
              {(step.completed || step.current) && (
                <ArrowRight className="w-4 h-4 text-gray-400" />
              )}
            </div>
          ))}
        </div>

        {/* Next Step Action */}
        {nextStep && (
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400 mb-1">Next Step:</p>
                <p className="text-white font-medium">{nextStep.title}</p>
              </div>
              <Button
                onClick={handleContinue}
                className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Completion Message */}
        {completionPercentage === 100 && (
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">
                Journey Complete!
              </h4>
              <p className="text-gray-400 text-sm mb-4">
                You've completed all steps. Continue learning and growing!
              </p>
              <Button
                onClick={() => navigate('/dashboard')}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
              >
                View Dashboard
              </Button>
            </div>
          </div>
        )}

        {/* Time Estimate */}
        {nextStep && completionPercentage < 100 && (
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-center gap-2 text-blue-300">
              <Clock className="w-4 h-4" />
              <span className="text-sm">
                Estimated time to complete: {6 - Math.floor(completionPercentage / 20)} more steps
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkflowGuide;