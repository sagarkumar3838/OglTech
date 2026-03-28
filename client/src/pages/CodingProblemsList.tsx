import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  Trophy, 
  Clock, 
  Users, 
  CheckCircle, 
  Circle,
  Play,
  Target
} from 'lucide-react';
import { TechIcon } from '@/utils/techIcons';
import { supabase } from '@/lib/supabase';

interface CodingProblem {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  programming_language: string;
  category: string;
  points: number;
  tags: string[];
  time_limit: number;
  total_submissions?: number;
  success_rate?: number;
  unique_solvers?: number;
  user_status?: 'not_started' | 'in_progress' | 'completed';
  user_best_score?: number;
}

const CodingProblemsList: React.FC = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<CodingProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [categories, setCategories] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);

  useEffect(() => {
    loadProblems();
  }, []);

  useEffect(() => {
    filterProblems();
  }, [problems, searchTerm, difficultyFilter, languageFilter, categoryFilter, statusFilter]);

  const loadProblems = async () => {
    try {
      setIsLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data: problemsData, error: problemsError } = await supabase
        .from('coding_problems')
        .select('*')
        .order('difficulty', { ascending: true })
        .order('title', { ascending: true });

      if (problemsError) throw problemsError;

      let userProgress: any[] = [];
      if (user) {
        const { data: progressData, error: progressError } = await supabase
          .from('user_coding_progress')
          .select('problem_id, status, best_score')
          .eq('user_id', user.id);

        if (!progressError) {
          userProgress = progressData || [];
        }
      }

      const problemsWithProgress = problemsData.map(problem => {
        const progress = userProgress.find(p => p.problem_id === problem.id);
        return {
          ...problem,
          user_status: progress?.status || 'not_started',
          user_best_score: progress?.best_score || 0
        };
      });

      setProblems(problemsWithProgress);

      const uniqueCategories = [...new Set(problemsData.map(p => p.category).filter(Boolean))];
      const uniqueLanguages = [...new Set(problemsData.map(p => p.programming_language).filter(Boolean))];
      
      setCategories(uniqueCategories);
      setLanguages(uniqueLanguages);

    } catch (error) {
      console.error('Error loading problems:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterProblems = () => {
    let filtered = problems;

    if (searchTerm) {
      filtered = filtered.filter(problem =>
        problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(problem => problem.difficulty === difficultyFilter);
    }

    if (languageFilter !== 'all') {
      filtered = filtered.filter(problem => problem.programming_language === languageFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(problem => problem.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(problem => problem.user_status === statusFilter);
    }

    setFilteredProblems(filtered);
  };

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in_progress':
        return <Play className="w-5 h-5 text-yellow-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  };

  const getCompletionStats = () => {
    const completed = problems.filter(p => p.user_status === 'completed').length;
    const inProgress = problems.filter(p => p.user_status === 'in_progress').length;
    const total = problems.length;
    
    return { completed, inProgress, total };
  };

  const stats = getCompletionStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand mx-auto mb-4"></div>
          <p>Loading coding problems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold">Coding Problems</h1>
              <p className="text-muted-foreground mt-1">
                Practice your programming skills with real-world challenges
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Target className="w-8 h-8 text-brand" />
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-sm text-muted-foreground">Total Problems</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.completed}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Play className="w-8 h-8 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold">{stats.inProgress}</p>
                    <p className="text-sm text-muted-foreground">In Progress</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Trophy className="w-8 h-8 text-accent" />
                  <div>
                    <p className="text-2xl font-bold">
                      {Math.round((stats.completed / stats.total) * 100) || 0}%
                    </p>
                    <p className="text-sm text-muted-foreground">Completion Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  id="problemListSearch"
                  name="problemListSearch"
                  placeholder="Search problems..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>

              <Select value={languageFilter} onValueChange={setLanguageFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {languages.map(lang => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {filteredProblems.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No problems found</h3>
              <p className="text-muted-foreground">
                Try adjusting your filters or search terms
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredProblems.map((problem) => (
              <Card 
                key={problem.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/coding/problem/${problem.id}`)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(problem.user_status)}
                        <h3 className="text-lg font-semibold">{problem.title}</h3>
                        <TechIcon 
                          name={problem.programming_language} 
                          variant="plain" 
                          colored={true} 
                          size={20} 
                        />
                      </div>

                      <p className="text-muted-foreground mb-3 line-clamp-2">
                        {problem.description}
                      </p>

                      <div className="flex items-center gap-4 mb-3">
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
                      </div>

                      {problem.tags && problem.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {problem.tags.slice(0, 5).map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {problem.tags.length > 5 && (
                            <Badge variant="secondary" className="text-xs">
                              +{problem.tags.length - 5} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="text-right ml-4">
                      {problem.user_status === 'completed' && (
                        <div className="text-sm text-green-600 dark:text-green-400 mb-2">
                          Best Score: {problem.user_best_score}/100
                        </div>
                      )}

                      <Button className="mt-2">
                        {problem.user_status === 'completed' ? 'Review' : 'Solve'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CodingProblemsList;