import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { 
  Brain, 
  Clock, 
  FileText, 
  Send, 
  AlertCircle, 
  CheckCircle,
  Lightbulb,
  Target
} from 'lucide-react';
import { useAssessmentSession } from '../../contexts/AssessmentSessionContext';
import { cn } from '../../lib/utils';

interface Scenario {
  id: string;
  title: string;
  description: string;
  scenario_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  evaluation_criteria: Record<string, any>;
  time_limit_minutes: number;
}

interface ScenarioResponse {
  id: string;
  scenario_id: string;
  response_text: string;
  ai_evaluation: Record<string, any>;
  score?: number;
  feedback?: string;
  evaluation_status: 'pending' | 'processing' | 'completed' | 'failed';
}

interface ScenarioAssessmentProps {
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  scenarioLimit?: number;
  onComplete?: (responses: ScenarioResponse[]) => void;
}

export const ScenarioAssessment: React.FC<ScenarioAssessmentProps> = ({
  difficulty,
  category,
  scenarioLimit = 3,
  onComplete
}) => {
  const { currentSession, isSessionActive, sessionTimeElapsed } = useAssessmentSession();
  
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [response, setResponse] = useState('');
  const [responses, setResponses] = useState<ScenarioResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showCriteria, setShowCriteria] = useState(false);

  useEffect(() => {
    loadScenarios();
  }, [difficulty, category, scenarioLimit]);

  useEffect(() => {
    if (scenarios[currentScenarioIndex]) {
      setResponse('');
      setTimeRemaining(scenarios[currentScenarioIndex].time_limit_minutes * 60);
      setShowCriteria(false);
    }
  }, [currentScenarioIndex, scenarios]);

  // Timer for scenario time limit
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (timeRemaining > 0 && isSessionActive) {
      interval = setInterval(() => {
        setTimeRemaining(prev => Math.max(0, prev - 1));
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [timeRemaining, isSessionActive]);

  const loadScenarios = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Mock scenarios data (in real implementation, this would call the API)
      const mockScenarios: Scenario[] = [
        {
          id: '1',
          title: 'Customer Service Crisis',
          description: 'Handle a difficult customer situation',
          scenario_text: `You are a customer service manager at a software company. A major client has been experiencing system outages for the past 3 hours, affecting their business operations. The client is extremely frustrated and threatening to cancel their contract worth $500,000 annually. Your technical team estimates it will take another 2-4 hours to fully resolve the issue.

The client's CEO has just called you directly, bypassing normal support channels. They are demanding immediate answers and compensation. How do you handle this situation?

Consider:
- Immediate response and communication strategy
- Technical resolution approach
- Relationship preservation
- Compensation and future prevention measures`,
          difficulty: 'medium',
          category: 'customer-service',
          evaluation_criteria: {
            communication: { weight: 0.3, description: 'Clear, empathetic, and professional communication' },
            problem_solving: { weight: 0.25, description: 'Systematic approach to resolving the issue' },
            relationship_management: { weight: 0.25, description: 'Preserving client relationship and trust' },
            business_acumen: { weight: 0.2, description: 'Understanding business impact and appropriate compensation' }
          },
          time_limit_minutes: 20
        },
        {
          id: '2',
          title: 'Team Conflict Resolution',
          description: 'Resolve a conflict between team members',
          scenario_text: `You are a project manager leading a critical software development project with a tight deadline. Two senior developers, Alex and Jordan, have been in conflict for the past week. Alex believes Jordan's code quality is subpar and is slowing down the project. Jordan feels Alex is being overly critical and micromanaging.

The conflict has escalated to the point where they refuse to work together directly. Other team members are starting to take sides, and the project timeline is at risk. You need to resolve this situation quickly while maintaining team morale and project momentum.

What is your approach to resolving this conflict and getting the project back on track?`,
          difficulty: 'hard',
          category: 'leadership',
          evaluation_criteria: {
            conflict_resolution: { weight: 0.35, description: 'Effective mediation and resolution strategies' },
            leadership: { weight: 0.25, description: 'Demonstrating strong leadership qualities' },
            team_dynamics: { weight: 0.25, description: 'Understanding and managing team relationships' },
            project_management: { weight: 0.15, description: 'Keeping project on track while resolving issues' }
          },
          time_limit_minutes: 25
        },
        {
          id: '3',
          title: 'Ethical Dilemma',
          description: 'Navigate an ethical challenge in the workplace',
          scenario_text: `You are a data analyst at a marketing company. Your manager has asked you to analyze customer data to identify patterns that could increase sales. During your analysis, you discover that the company has been collecting personal information from customers without proper consent, potentially violating privacy regulations.

When you bring this to your manager's attention, they tell you to "focus on the analysis, not the legal stuff" and hint that questioning company practices could affect your upcoming performance review. You know that using this data could lead to significant legal and reputational risks for the company.

How do you handle this ethical dilemma while protecting both the company's interests and your own career?`,
          difficulty: 'hard',
          category: 'ethics',
          evaluation_criteria: {
            ethical_reasoning: { weight: 0.4, description: 'Clear ethical analysis and moral reasoning' },
            risk_assessment: { weight: 0.25, description: 'Understanding legal and business risks' },
            professional_integrity: { weight: 0.2, description: 'Maintaining professional standards' },
            communication: { weight: 0.15, description: 'Effectively communicating concerns' }
          },
          time_limit_minutes: 30
        }
      ];

      setScenarios(mockScenarios.slice(0, scenarioLimit));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const submitResponse = async () => {
    if (!response.trim() || !currentSession || !isSessionActive) return;

    setIsSubmitting(true);
    setError(null);

    try {
      // Mock submission (in real implementation, this would call the API)
      const mockResponse: ScenarioResponse = {
        id: `response-${Date.now()}`,
        scenario_id: scenarios[currentScenarioIndex].id,
        response_text: response,
        ai_evaluation: {
          scores: {
            communication: 85,
            problem_solving: 78,
            leadership: 82,
            overall: 81
          },
          strengths: ['Clear communication', 'Systematic approach', 'Empathy'],
          improvements: ['More specific action items', 'Timeline clarity']
        },
        score: 81,
        feedback: 'Good response showing understanding of the situation and stakeholder needs. Consider providing more specific timelines and action items.',
        evaluation_status: 'completed'
      };

      const newResponses = [...responses, mockResponse];
      setResponses(newResponses);

      if (currentScenarioIndex < scenarios.length - 1) {
        setCurrentScenarioIndex(currentScenarioIndex + 1);
      } else {
        if (onComplete) {
          onComplete(newResponses);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTimeColor = () => {
    const percentage = (timeRemaining / (scenarios[currentScenarioIndex]?.time_limit_minutes * 60 || 1)) * 100;
    if (percentage > 50) return 'text-green-600 dark:text-green-400';
    if (percentage > 25) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading scenarios...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadScenarios} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (scenarios.length === 0) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <p className="text-slate-600 dark:text-slate-400">No scenarios available.</p>
        </CardContent>
      </Card>
    );
  }

  const currentScenario = scenarios[currentScenarioIndex];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="glass-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Scenario Assessment
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{formatTime(sessionTimeElapsed)}</span>
              </div>
              <Badge variant="outline">
                Scenario {currentScenarioIndex + 1} of {scenarios.length}
              </Badge>
            </div>
          </div>
          <Progress value={(currentScenarioIndex + 1) / scenarios.length * 100} className="mt-4" />
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenario Description */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{currentScenario.title}</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge className={getDifficultyColor(currentScenario.difficulty)}>
                    {currentScenario.difficulty}
                  </Badge>
                  <Badge variant="outline">{currentScenario.category}</Badge>
                </div>
              </div>
              <p className="text-slate-600 dark:text-slate-400">{currentScenario.description}</p>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-6 border-l-4 border-brand">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-brand mt-1 flex-shrink-0" />
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {currentScenario.scenario_text}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Response Area */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Your Response</CardTitle>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Provide a detailed response addressing the scenario. Consider all aspects and stakeholders involved.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  className="w-full h-64 p-4 border rounded-lg resize-none bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  placeholder="Write your detailed response here. Consider the evaluation criteria and provide specific examples and action items..."
                />
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-500">
                    {response.length} characters
                  </div>
                  <Button
                    onClick={submitResponse}
                    disabled={!response.trim() || isSubmitting || timeRemaining === 0}
                    className="min-w-[120px]"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {isSubmitting ? 'Submitting...' : 
                     currentScenarioIndex === scenarios.length - 1 ? 'Complete' : 'Submit & Next'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Timer */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Time Remaining
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className={cn("text-3xl font-bold", getTimeColor())}>
                  {formatTime(timeRemaining)}
                </div>
                <div className="text-sm text-slate-500 mt-1">
                  of {currentScenario.time_limit_minutes} minutes
                </div>
                <Progress 
                  value={(timeRemaining / (currentScenario.time_limit_minutes * 60)) * 100} 
                  className="mt-3"
                />
              </div>
            </CardContent>
          </Card>

          {/* Evaluation Criteria */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5" />
                Evaluation Criteria
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(currentScenario.evaluation_criteria).map(([key, criteria]: [string, any]) => (
                  <div key={key} className="border-l-2 border-brand/30 pl-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm capitalize">
                        {key.replace('_', ' ')}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(criteria.weight * 100)}%
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {criteria.description}
                    </p>
                  </div>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCriteria(!showCriteria)}
                className="w-full mt-4"
              >
                <Lightbulb className="w-4 h-4 mr-2" />
                {showCriteria ? 'Hide Tips' : 'Show Tips'}
              </Button>

              {showCriteria && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 text-sm mb-2">
                    Response Tips:
                  </h4>
                  <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1">
                    <li>• Be specific with examples and action items</li>
                    <li>• Consider multiple stakeholder perspectives</li>
                    <li>• Address both immediate and long-term solutions</li>
                    <li>• Show empathy and professional judgment</li>
                    <li>• Provide clear reasoning for your decisions</li>
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Progress */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {scenarios.map((scenario, index) => (
                  <div key={scenario.id} className="flex items-center gap-2">
                    {index < currentScenarioIndex ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : index === currentScenarioIndex ? (
                      <div className="w-4 h-4 border-2 border-brand rounded-full" />
                    ) : (
                      <div className="w-4 h-4 border-2 border-slate-300 dark:border-slate-600 rounded-full" />
                    )}
                    <span className={cn(
                      "text-sm",
                      index === currentScenarioIndex ? "font-medium" : "text-slate-600 dark:text-slate-400"
                    )}>
                      {scenario.title}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ScenarioAssessment;