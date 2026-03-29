import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Brain, Code, FileText, Play, BarChart3 } from 'lucide-react';
import { AssessmentSessionProvider } from '../contexts/AssessmentSessionContext';
import MCQAssessment from '../components/assessment/MCQAssessment';
import CodingAssessment from '../components/assessment/CodingAssessment';
import ScenarioAssessment from '../components/assessment/ScenarioAssessment';
import { MCQResponse, CodeSubmission } from '../services/aiEvaluationSimpleService';

type AssessmentType = 'mcq' | 'coding' | 'scenario' | null;

const AIEvaluationSimple: React.FC = () => {
  const [selectedAssessment, setSelectedAssessment] = useState<AssessmentType>(null);
  const [isStarted, setIsStarted] = useState(false);

  const assessmentTypes = [
    {
      type: 'mcq' as const,
      title: 'Multiple Choice Questions',
      description: 'Test your knowledge with carefully crafted MCQ questions',
      icon: FileText,
      color: 'bg-blue-500',
      difficulty: 'Easy to Hard',
      duration: '20-30 minutes'
    },
    {
      type: 'coding' as const,
      title: 'Coding Challenges',
      description: 'Solve programming problems and demonstrate your coding skills',
      icon: Code,
      color: 'bg-green-500',
      difficulty: 'Medium to Hard',
      duration: '45-60 minutes'
    },
    {
      type: 'scenario' as const,
      title: 'Real-world Scenarios',
      description: 'Apply your knowledge to practical, real-world situations',
      icon: Brain,
      color: 'bg-purple-500',
      difficulty: 'Medium to Hard',
      duration: '30-45 minutes'
    }
  ];

  const handleStartAssessment = (type: AssessmentType) => {
    setSelectedAssessment(type);
    setIsStarted(true);
  };

  const handleAssessmentComplete = (responses: MCQResponse[] | CodeSubmission[] | any[]) => {
    console.log('Assessment completed:', responses);
    // Here you could show results, redirect to results page, etc.
  };

  const resetAssessment = () => {
    setSelectedAssessment(null);
    setIsStarted(false);
  };
  if (isStarted && selectedAssessment) {
    return (
      <AssessmentSessionProvider>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <Button variant="outline" onClick={resetAssessment}>
                ← Back to Assessment Selection
              </Button>
            </div>

            {selectedAssessment === 'mcq' && (
              <MCQAssessment
                difficulty="medium"
                questionLimit={10}
                onComplete={handleAssessmentComplete}
              />
            )}

            {selectedAssessment === 'coding' && (
              <CodingAssessment
                difficulty="medium"
                language="javascript"
                problemLimit={3}
                onComplete={handleAssessmentComplete}
              />
            )}

            {selectedAssessment === 'scenario' && (
              <ScenarioAssessment
                difficulty="medium"
                scenarioLimit={2}
                onComplete={handleAssessmentComplete}
              />
            )}
          </div>
        </div>
      </AssessmentSessionProvider>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            AI Evaluation System
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            Experience our simplified, high-performance AI evaluation platform with complete database isolation 
            and advanced assessment capabilities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="glass-card text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold mb-2">Real-time Analytics</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Get instant feedback and detailed performance analytics
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Brain className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold mb-2">CRI Scoring</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Advanced Cognitive Reasoning Index calculation
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Code className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold mb-2">Multi-format Assessment</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                MCQ, coding challenges, and scenario-based evaluations
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-8">
            Choose Your Assessment Type
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {assessmentTypes.map((assessment) => {
              const IconComponent = assessment.icon;
              return (
                <Card key={assessment.type} className="glass-card hover:shadow-lg transition-all duration-300">
                  <CardHeader>
                    <div className={`w-16 h-16 ${assessment.color} rounded-lg flex items-center justify-center mb-4`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">{assessment.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-slate-600 dark:text-slate-400">
                      {assessment.description}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Difficulty:</span>
                        <Badge variant="outline">{assessment.difficulty}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Duration:</span>
                        <span className="text-sm font-medium">{assessment.duration}</span>
                      </div>
                    </div>

                    <Button 
                      onClick={() => handleStartAssessment(assessment.type)}
                      className="w-full"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Assessment
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIEvaluationSimple;