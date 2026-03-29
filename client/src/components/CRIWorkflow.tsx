import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { supabase } from '../config/supabase';
import {
  User,
  Target,
  Brain,
  Zap,
  Award,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Users,
  Briefcase
} from 'lucide-react';

enum WorkflowStep {
  WELCOME = 'welcome',
  PROFILE_CHECK = 'profile_check',
  SKILL_SELECTION = 'skill_selection',
  ASSESSMENT = 'assessment',
  CRI_CALCULATION = 'cri_calculation',
  CAREER_RECOMMENDATIONS = 'career_recommendations',
  DASHBOARD_REDIRECT = 'dashboard_redirect'
}

interface UserProfile {
  id: string;
  user_id: string;
  full_name?: string;
  career_goal?: string;
  profile_complete: boolean;
}

export const CRIWorkflow: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState<WorkflowStep>(WorkflowStep.WELCOME);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      checkUserProfile();
    }
  }, [user]);

  const checkUserProfile = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();
      setUserProfile(data as UserProfile);
    } catch (err) {
      console.error('Error loading profile:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-6 h-6 text-blue-500" />
                CRI Assessment Workflow
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                Welcome{userProfile?.full_name ? `, ${userProfile.full_name}` : ''}! 
                Complete your assessment to get personalized career recommendations.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <Button onClick={() => navigate('/dashboard')} variant="outline">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Go to Dashboard
                </Button>
                <Button onClick={() => navigate('/practice')} className="bg-blue-600 text-white">
                  <Target className="w-4 h-4 mr-2" />
                  Start Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CRIWorkflow;