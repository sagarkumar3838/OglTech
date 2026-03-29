import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, Code, FileText, Trophy, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface AssessmentSession {
  id: string;
  assessment_type: 'mcq' | 'coding' | 'scenario';
  status: 'active' | 'paused' | 'completed' | 'terminated';
  started_at: string;
  completed_at?: string;
  metadata: Record<string, any>;
}

interface UserAccess {
  has_premium_access: boolean;
  access_level: 'basic' | 'premium' | 'enterprise';
  features_enabled: Record<string, any>;
}

export const AIEvaluation: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentSession, setCurrentSession] = useState<AssessmentSession | null>(null);
  const [userAccess, setUserAccess] = useState<UserAccess | null>(null);
  const [selectedAssessmentType, setSelectedAssessmentType] = useState<'mcq' | 'coding' | 'scenario'>('mcq');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserAccess();
    }
  }, [user]);

  const loadUserAccess = async () => {
    try {
      // Load access via API
      setUserAccess({
        has_premium_access: false,
        access_level: 'basic',
        features_enabled: {}
      });
    } catch (error) {
      console.error('Error loading user access:', error);
    }
  };

  const startAssessment = async (assessmentType: 'mcq' | 'coding' | 'scenario') => {
    if (!user) return;
    setIsLoading(true);
    try {
      setSelectedAssessmentType(assessmentType);
    } catch (error) {
      console.error('Error starting assessment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Authentication Required</h2>
            <p className="text-slate-600 mb-4">Please log in to access the AI Evaluation system.</p>
            <Button onClick={() => navigate('/login')}>Log In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Brain className="w-8 h-8 text-blue-400" />
            AI Evaluation System
          </h1>
          <p className="text-slate-400 mt-2">
            Comprehensive assessment platform — MCQ, Coding & Scenario-based evaluations
          </p>
        </div>

        {userAccess && (
          <div className="mb-6">
            <Badge className={
              userAccess.access_level === 'enterprise' ? 'bg-purple-600' :
              userAccess.access_level === 'premium' ? 'bg-blue-600' : 'bg-slate-600'
            }>
              {userAccess.access_level.toUpperCase()} Access
            </Badge>
          </div>
        )}

        <Tabs defaultValue="mcq" className="w-full">
          <TabsList className="grid grid-cols-3 w-full max-w-lg mb-6">
            <TabsTrigger value="mcq" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              MCQ
            </TabsTrigger>
            <TabsTrigger value="coding" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              Coding
            </TabsTrigger>
            <TabsTrigger value="scenario" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Scenario
            </TabsTrigger>
          </TabsList>

          <TabsContent value="mcq">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  MCQ Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Test your theoretical knowledge with multiple-choice questions across various skill areas.
                </p>
                <Button
                  onClick={() => startAssessment('mcq')}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isLoading ? 'Starting...' : 'Start MCQ Assessment'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="coding">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-green-500" />
                  Coding Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Demonstrate practical coding skills by solving real-world programming challenges.
                </p>
                <Button
                  onClick={() => startAssessment('coding')}
                  disabled={isLoading}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isLoading ? 'Starting...' : 'Start Coding Assessment'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scenario">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-500" />
                  Scenario Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Apply your skills to real-world scenarios and demonstrate problem-solving abilities.
                </p>
                <Button
                  onClick={() => startAssessment('scenario')}
                  disabled={isLoading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isLoading ? 'Starting...' : 'Start Scenario Assessment'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {showResults && results && (
          <Card className="mt-6 glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Assessment Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm text-slate-700 dark:text-slate-300">
                {JSON.stringify(results, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default AIEvaluation;