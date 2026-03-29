import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Target, 
  BookOpen, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Star,
  Clock,
  Award
} from 'lucide-react';

interface OnboardingData {
  display_name: string;
  experience_level: string;
  current_role: string;
  goals: string[];
  preferred_learning_style: string;
  time_commitment: string;
  background_info: string;
}

const Onboarding: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [onboardingData, setOnboardingData] = useState<OnboardingData>({
    display_name: '',
    experience_level: '',
    current_role: '',
    goals: [],
    preferred_learning_style: '',
    time_commitment: '',
    background_info: ''
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Check if user has already completed onboarding
    checkOnboardingStatus();
  }, [user, navigate]);

  const checkOnboardingStatus = async () => {
    try {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (profile && profile.onboarding_completed) {
        navigate('/career-selection');
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
    }
  };

  const handleInputChange = (field: keyof OnboardingData, value: string | string[]) => {
    setOnboardingData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGoalToggle = (goal: string) => {
    const currentGoals = onboardingData.goals;
    const updatedGoals = currentGoals.includes(goal)
      ? currentGoals.filter(g => g !== goal)
      : [...currentGoals, goal];
    
    handleInputChange('goals', updatedGoals);
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // Save onboarding data to user profile
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          display_name: onboardingData.display_name,
          experience_level: onboardingData.experience_level,
          current_role: onboardingData.current_role,
          goals: onboardingData.goals,
          preferred_learning_style: onboardingData.preferred_learning_style,
          time_commitment: onboardingData.time_commitment,
          background_info: onboardingData.background_info,
          onboarding_completed: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      if (error) throw error;

      // Navigate to career selection
      navigate('/career-selection');
    } catch (error) {
      console.error('Error saving onboarding data:', error);
      alert('Error saving your information. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return onboardingData.display_name.trim() !== '' && onboardingData.experience_level !== '';
      case 2:
        return onboardingData.current_role.trim() !== '' && onboardingData.goals.length > 0;
      case 3:
        return onboardingData.preferred_learning_style !== '' && onboardingData.time_commitment !== '';
      case 4:
        return true; // Background info is optional
      default:
        return false;
    }
  };

  const experienceLevels = [
    { value: 'beginner', label: 'Beginner', description: 'New to programming and tech' },
    { value: 'intermediate', label: 'Intermediate', description: 'Some experience with coding' },
    { value: 'advanced', label: 'Advanced', description: 'Experienced developer' },
    { value: 'expert', label: 'Expert', description: 'Senior level with deep expertise' }
  ];

  const careerGoals = [
    'Get my first tech job',
    'Switch to a new technology stack',
    'Advance to senior developer',
    'Become a team lead',
    'Start my own company',
    'Improve problem-solving skills',
    'Learn AI/ML technologies',
    'Master system design',
    'Become a full-stack developer',
    'Specialize in a specific domain'
  ];

  const learningStyles = [
    { value: 'visual', label: 'Visual', description: 'Learn through diagrams and videos' },
    { value: 'hands-on', label: 'Hands-on', description: 'Learn by doing and practicing' },
    { value: 'reading', label: 'Reading', description: 'Learn through documentation and articles' },
    { value: 'mixed', label: 'Mixed', description: 'Combination of different approaches' }
  ];

  const timeCommitments = [
    { value: '1-2 hours/week', label: '1-2 hours/week', description: 'Light learning pace' },
    { value: '3-5 hours/week', label: '3-5 hours/week', description: 'Moderate learning pace' },
    { value: '6-10 hours/week', label: '6-10 hours/week', description: 'Intensive learning pace' },
    { value: '10+ hours/week', label: '10+ hours/week', description: 'Full-time learning' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome to SkillEval
          </h1>
          <p className="text-gray-300">
            Let's personalize your learning journey
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-300 mb-2">
            <span>Step {currentStep} of {totalSteps}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <Card className="glass-card border-white/10">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              {currentStep === 1 && <><User className="w-5 h-5" /> Personal Information</>}
              {currentStep === 2 && <><Target className="w-5 h-5" /> Career Goals</>}
              {currentStep === 3 && <><BookOpen className="w-5 h-5" /> Learning Preferences</>}
              {currentStep === 4 && <><CheckCircle className="w-5 h-5" /> Additional Information</>}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="displayName" className="text-gray-200">
                    Display Name *
                  </Label>
                  <Input
                    id="displayName"
                    value={onboardingData.display_name}
                    onChange={(e) => handleInputChange('display_name', e.target.value)}
                    placeholder="How should we address you?"
                    className="bg-white/10 border-white/20 text-white placeholder-gray-400"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-gray-200">Experience Level *</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {experienceLevels.map((level) => (
                      <div
                        key={level.value}
                        onClick={() => handleInputChange('experience_level', level.value)}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          onboardingData.experience_level === level.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="font-semibold text-white">{level.label}</div>
                        <div className="text-sm text-gray-300">{level.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Career Goals */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="currentRole" className="text-gray-200">
                    Current Role/Position *
                  </Label>
                  <Input
                    id="currentRole"
                    value={onboardingData.current_role}
                    onChange={(e) => handleInputChange('current_role', e.target.value)}
                    placeholder="e.g., Student, Junior Developer, Career Changer"
                    className="bg-white/10 border-white/20 text-white placeholder-gray-400"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-gray-200">Career Goals * (Select all that apply)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {careerGoals.map((goal) => (
                      <Badge
                        key={goal}
                        onClick={() => handleGoalToggle(goal)}
                        className={`cursor-pointer p-3 text-center transition-all ${
                          onboardingData.goals.includes(goal)
                            ? 'bg-purple-500 text-white hover:bg-purple-600'
                            : 'bg-white/10 text-gray-300 hover:bg-white/20'
                        }`}
                      >
                        {goal}
                      </Badge>
                    ))}
                  </div>
                  {onboardingData.goals.length > 0 && (
                    <p className="text-sm text-gray-400">
                      Selected {onboardingData.goals.length} goal{onboardingData.goals.length !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Learning Preferences */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-gray-200">Preferred Learning Style *</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {learningStyles.map((style) => (
                      <div
                        key={style.value}
                        onClick={() => handleInputChange('preferred_learning_style', style.value)}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          onboardingData.preferred_learning_style === style.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="font-semibold text-white">{style.label}</div>
                        <div className="text-sm text-gray-300">{style.description}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-gray-200">Time Commitment *</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {timeCommitments.map((commitment) => (
                      <div
                        key={commitment.value}
                        onClick={() => handleInputChange('time_commitment', commitment.value)}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          onboardingData.time_commitment === commitment.value
                            ? 'border-purple-500 bg-purple-500/20'
                            : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-purple-400" />
                          <div className="font-semibold text-white">{commitment.label}</div>
                        </div>
                        <div className="text-sm text-gray-300">{commitment.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Additional Information */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="backgroundInfo" className="text-gray-200">
                    Tell us about your background (Optional)
                  </Label>
                  <Textarea
                    id="backgroundInfo"
                    value={onboardingData.background_info}
                    onChange={(e) => handleInputChange('background_info', e.target.value)}
                    placeholder="Share any relevant experience, education, or specific areas of interest..."
                    rows={4}
                    className="bg-white/10 border-white/20 text-white placeholder-gray-400"
                  />
                </div>

                <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-300 mb-2">
                    <Award className="w-5 h-5" />
                    <span className="font-semibold">Ready to Start!</span>
                  </div>
                  <p className="text-green-200 text-sm">
                    You're all set to begin your personalized learning journey. 
                    We'll use this information to recommend the best career paths and 
                    create a customized assessment plan for you.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              <Button
                onClick={handlePrevious}
                disabled={currentStep === 1}
                variant="outline"
                className="flex items-center gap-2 border-white/20 text-gray-300 hover:bg-white/10"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid()}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                >
                  {isSubmitting ? 'Saving...' : 'Complete Setup'}
                  <CheckCircle className="w-4 h-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Onboarding;