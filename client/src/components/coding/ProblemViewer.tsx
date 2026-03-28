import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, Trophy, Users, Target } from 'lucide-react';
import { TechIcon } from '@/utils/techIcons';

interface TestCase {
  input: string;
  expectedOutput: string;
  explanation?: string;
  isHidden: boolean;
}

interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  programming_language: string;
  starter_code: string;
  test_cases: TestCase[];
  time_limit: number;
  memory_limit: number;
  category: string;
  points: number;
  tags: string[];
  total_submissions?: number;
  success_rate?: number;
  unique_solvers?: number;
}

interface ProblemViewerProps {
  problem: CodingProblem;
  showStats?: boolean;
  compact?: boolean;
}

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'easy':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
    case 'hard':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  }
};

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
};

const formatMemory = (mb: number): string => {
  return `${mb}MB`;
};

export const ProblemViewer: React.FC<ProblemViewerProps> = ({
  problem,
  showStats = true,
  compact = false
}) => {
  const visibleTestCases = problem.test_cases.filter(tc => !tc.isHidden);

  return (
    <Card className="w-full">
      <CardHeader className={compact ? 'pb-3' : ''}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2 mb-2">
              <TechIcon 
                name={problem.programming_language} 
                variant="plain" 
                colored={true} 
                size={24} 
              />
              {problem.title}
            </CardTitle>
            
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={getDifficultyColor(problem.difficulty)}>
                {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
              </Badge>
              
              <Badge variant="outline">
                {problem.category}
              </Badge>
              
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Trophy className="w-4 h-4" />
                {problem.points} points
              </div>
              
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                {formatTime(problem.time_limit)}
              </div>
              
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Target className="w-4 h-4" />
                {formatMemory(problem.memory_limit)}
              </div>
            </div>
          </div>
        </div>
        
        {showStats && (problem.total_submissions || problem.success_rate || problem.unique_solvers) && (
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
            {problem.total_submissions && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Users className="w-4 h-4" />
                {problem.total_submissions} submissions
              </div>
            )}
            
            {problem.success_rate && (
              <div className="text-sm text-muted-foreground">
                {problem.success_rate}% success rate
              </div>
            )}
            
            {problem.unique_solvers && (
              <div className="text-sm text-muted-foreground">
                {problem.unique_solvers} solvers
              </div>
            )}
          </div>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Problem Description */}
        <div>
          <h3 className="font-semibold mb-2">Problem Description</h3>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-muted-foreground whitespace-pre-wrap">
              {problem.description}
            </p>
          </div>
        </div>
        
        {/* Tags */}
        {problem.tags && problem.tags.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Tags</h3>
            <div className="flex flex-wrap gap-1">
              {problem.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        <Separator />
        
        {/* Test Cases */}
        {visibleTestCases.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Example Test Cases</h3>
            <div className="space-y-4">
              {visibleTestCases.map((testCase, index) => (
                <Card key={index} className="bg-muted/30">
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Input:
                        </h4>
                        <code className="block p-2 bg-background rounded text-sm font-mono">
                          {testCase.input}
                        </code>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Expected Output:
                        </h4>
                        <code className="block p-2 bg-background rounded text-sm font-mono">
                          {testCase.expectedOutput}
                        </code>
                      </div>
                      
                      {testCase.explanation && (
                        <div>
                          <h4 className="text-sm font-medium text-muted-foreground mb-1">
                            Explanation:
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {testCase.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            {problem.test_cases.some(tc => tc.isHidden) && (
              <p className="text-sm text-muted-foreground mt-2">
                Note: Additional hidden test cases will be used for evaluation.
              </p>
            )}
          </div>
        )}
        
        {/* Constraints */}
        <div className="bg-muted/30 p-4 rounded-lg">
          <h3 className="font-semibold mb-2">Constraints</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Time Limit: {formatTime(problem.time_limit)}</li>
            <li>• Memory Limit: {formatMemory(problem.memory_limit)}</li>
            <li>• Language: {problem.programming_language}</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProblemViewer;