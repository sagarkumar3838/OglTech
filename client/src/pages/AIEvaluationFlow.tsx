import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { 
  Brain, Code, FileText, Play, CheckCircle2, 
  Clock, AlertTriangle, ArrowRight, Loader2 
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AIEvaluationSimpleService, AssessmentSession } from '../services/aiEvaluationSimpleService';
import MCQAssessment from '../components/assessment/MCQAssessment';
import CodingAssessment from '../components/assessment/CodingAssessment';
import ScenarioAssessment from '../components/assessment/ScenarioAssessment';
import { useNavigate } from 'react-router-dom';

type Phase = 'START' | 'MCQ' | 'CODING' | 'SCENARIO' | 'CALCULATING' | 'COMPLETED';

const AIEvaluationFlow: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [currentPhase, setCurrentPhase] = useState<Phase>('START');
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [scores, setScores] = useState({
    mcq: 0,
    coding: 0,
    scenario: 0
  });
  const [isLoading, setIsLoading] = useState(false);

  // Phase Configuration
  const phaseConfig = {
    MCQ: { duration: 20 * 60, title: 'Phase 1: Knowledge Assessment', icon: FileText },
    CODING: { duration: 60 * 60, title: 'Phase 2: Coding Proficiency', icon: Code },
    SCENARIO: { duration: 40 * 60, title: 'Phase 3: Tactical Scenarios', icon: Brain }
  };

  // Timer Effect
  useEffect(() => {
    if (timeLeft <= 0 || currentPhase === 'START' || currentPhase === 'COMPLETED' || currentPhase === 'CALCULATING') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handlePhaseTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, currentPhase]);

  const handlePhaseTimeout = () => {
    console.log(`Phase ${currentPhase} timed out!`);
    advancePhase();
  };

  const startAssessment = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const newSession = await AIEvaluationSimpleService.createAssessmentSession(user.id, 'unified', {
        started_at_flow: new Date().toISOString()
      });
      setSession(newSession);
      setCurrentPhase('MCQ');
      setTimeLeft(phaseConfig.MCQ.duration);
    } catch (error) {
      console.error('Failed to start assessment:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const advancePhase = useCallback(() => {
    if (currentPhase === 'MCQ') {
      setCurrentPhase('CODING');
      setTimeLeft(phaseConfig.CODING.duration);
    } else if (currentPhase === 'CODING') {
      setCurrentPhase('SCENARIO');
      setTimeLeft(phaseConfig.SCENARIO.duration);
    } else if (currentPhase === 'SCENARIO') {
      finishAssessment();
    }
  }, [currentPhase]);

  const finishAssessment = async () => {
    if (!session) return;
    setCurrentPhase('CALCULATING');
    try {
      await AIEvaluationSimpleService.submitUnifiedAssessmentResults(
        session.id,
        scores.mcq,
        scores.coding,
        scores.scenario
      );
      setCurrentPhase('COMPLETED');
    } catch (error) {
      console.error('Failed to submit results:', error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (currentPhase === 'START') {
    return (
      <div className="container max-w-4xl py-12">
        <Card className="glass-card overflow-hidden border-none shadow-2xl">
          <div className="h-2 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600" />
          <CardHeader className="text-center pb-8 pt-12">
            <div className="mx-auto w-20 h-20 bg-brand/10 rounded-2xl flex items-center justify-center mb-6">
              <Brain className="w-10 h-10 text-brand" />
            </div>
            <CardTitle className="text-4xl font-bold tracking-tight">AI Skill Evaluation 2.0</CardTitle>
            <CardDescription className="text-lg mt-2">
              Prove your readiness through our advanced 3-phase technical assessment.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-12 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <FileText className="w-8 h-8 text-blue-500 mb-4" />
                <h3 className="font-bold mb-1">Knowledge</h3>
                <p className="text-sm text-slate-500">20 Minutes MCQ</p>
              </div>
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <Code className="w-8 h-8 text-green-500 mb-4" />
                <h3 className="font-bold mb-1">Coding</h3>
                <p className="text-sm text-slate-500">1 Hour Challenges</p>
              </div>
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <Brain className="w-8 h-8 text-purple-500 mb-4" />
                <h3 className="font-bold mb-1">Scenarios</h3>
                <p className="text-sm text-slate-500">40 Minutes Strategy</p>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-8 flex gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />
              <p className="text-sm text-amber-800 dark:text-amber-400">
                <strong>Attention:</strong> This is a continuous session. Once started, the timer will not stop. Ensure you have a stable connection and 2 hours of dedicated time.
              </p>
            </div>

            <Button 
              size="lg" 
              className="w-full h-14 text-xl font-bold rounded-xl shadow-lg hover:shadow-brand/20 transition-all"
              onClick={startAssessment}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <Play className="mr-2 h-6 w-6" />}
              Begin Evaluation
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentPhase === 'CALCULATING') {
    return (
      <div className="container max-w-2xl py-24 text-center">
        <div className="animate-bounce mb-8">
          <Brain className="w-20 h-20 text-brand mx-auto opacity-50" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Generating Your Skill Index...</h2>
        <p className="text-slate-500 mb-8">Our AI is analyzing your responses across all 3 phases.</p>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand animate-progress-indefinite" />
        </div>
      </div>
    );
  }

  if (currentPhase === 'COMPLETED') {
    return (
      <div className="container max-w-2xl py-12">
        <Card className="glass-card text-center py-12">
          <CardHeader>
            <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <CardTitle className="text-3xl font-bold">Assessment Submitted!</CardTitle>
            <CardDescription className="text-lg">
              Your evaluation is complete. Your final Cognitive Readiness Index (CRI) has been calculated and sent to the administrator for review.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">What happens next?</h4>
              <ul className="text-left space-y-3">
                <li className="flex gap-3 text-sm">
                  <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center">1</Badge>
                  <span>Your CRI score is being verified by our AI validation engine.</span>
                </li>
                <li className="flex gap-3 text-sm">
                  <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center">2</Badge>
                  <span>Administrators will review your tactical scenarios and coding patterns.</span>
                </li>
                <li className="flex gap-3 text-sm">
                  <Badge variant="outline" className="h-5 w-5 rounded-full p-0 flex items-center justify-center">3</Badge>
                  <span>You will receive notification when your final certificate is ready in the dashboard.</span>
                </li>
              </ul>
            </div>
            <Button size="lg" variant="outline" className="w-full" onClick={() => navigate('/dashboard')}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Header with Progress & Timer */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-brand/10 rounded-lg">
              {currentPhase === 'MCQ' && <FileText className="w-6 h-6 text-brand" />}
              {currentPhase === 'CODING' && <Code className="w-6 h-6 text-brand" />}
              {currentPhase === 'SCENARIO' && <Brain className="w-6 h-6 text-brand" />}
            </div>
            <div>
              <h2 className="text-lg font-bold leading-none">{phaseConfig[currentPhase as keyof typeof phaseConfig].title}</h2>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold">
                Phase {currentPhase === 'MCQ' ? '1' : currentPhase === 'CODING' ? '2' : '3'} of 3
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 ${timeLeft < 300 ? 'border-red-500 bg-red-50 text-red-600 animate-pulse' : 'border-slate-200 bg-slate-50'}`}>
              <Clock className="w-5 h-5" />
              <span className="text-xl font-mono font-bold">{formatTime(timeLeft)}</span>
            </div>
            {/* Phase Progress bar */}
          </div>
        </div>
      </div>

      <main className="flex-1 container max-w-6xl py-8">
        {currentPhase === 'MCQ' && (
          <MCQAssessment 
            difficulty="medium" 
            questionLimit={10} 
            onComplete={(res) => {
              const score = Math.round((res.filter(r => r.is_correct).length / res.length) * 100);
              setScores(s => ({ ...s, mcq: score }));
              advancePhase();
            }}
          />
        )}

        {currentPhase === 'CODING' && (
          <CodingAssessment 
            difficulty="medium"
            problemLimit={1} // Single deep challenge requested
            onComplete={(res: any) => {
              const score = res[0]?.score || 0;
              setScores(s => ({ ...s, coding: score }));
              advancePhase();
            }}
          />
        )}

        {currentPhase === 'SCENARIO' && (
          <ScenarioAssessment 
            difficulty="medium"
            scenarioLimit={3} // User requested 3 scenario questions
            onComplete={(res: any) => {
              // Scenario scores are usually averages or complex
              const score = res.reduce((acc: number, curr: any) => acc + (curr.score || 0), 0) / res.length;
              setScores(s => ({ ...s, scenario: Math.round(score) }));
              advancePhase();
            }}
          />
        )}
      </main>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-sm text-slate-500">
          <p>Session ID: {session?.id.slice(0, 8)}...</p>
          <p>AI Evaluator Active | Non-Repeating Mode</p>
        </div>
      </footer>
    </div>
  );
};

export default AIEvaluationFlow;
