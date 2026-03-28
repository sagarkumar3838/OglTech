import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Icon } from '../utils/iconManager';
import { TechIcon } from '../utils/techIcons';
import { useNavigate } from 'react-router-dom';

interface CodingProblem {
  id: string;
  question_title: string;
  question_description: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  programming_language: string;
  skill_name: string;
  topics: string[];
  total_submissions?: number;
  avg_score?: number;
  success_rate?: number;
}

export const CodingProblems: React.FC = () => {
  const [problems, setProblems] = useState<CodingProblem[]>([]);
  const [filteredProblems, setFilteredProblems] = useState<CodingProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    filterProblems();
  }, [problems, searchTerm, difficultyFilter, languageFilter, skillFilter]);

  const fetchProblems = async () => {
    try {
      const response = await fetch('/api/coding-problems');
      if (response.ok) {
        const data = await response.json();
        setProblems(data);
      }
    } catch (error) {
      console.error('Error fetching problems:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProblems = () => {
    let filtered = problems;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(problem =>
        problem.question_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.question_description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        problem.topics.some(topic => topic.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Difficulty filter
    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(problem => problem.difficulty_level === difficultyFilter);
    }

    // Language filter
    if (languageFilter !== 'all') {
      filtered = filtered.filter(problem => problem.programming_language === languageFilter);
    }

    // Skill filter
    if (skillFilter !== 'all') {
      filtered = filtered.filter(problem => problem.skill_name === skillFilter);
    }

    setFilteredProblems(filtered);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'hard': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <Icon name="target" className="w-4 h-4" />;
      case 'medium': return <Icon name="brain" className="w-4 h-4" />;
      case 'hard': return <Icon name="zap" className="w-4 h-4" />;
      default: return <Icon name="code" className="w-4 h-4" />;
    }
  };

  const getLanguageIcon = (language: string) => {
    // Use the enhanced TechIcon component with comprehensive Devicon support
    return <TechIcon name={language.toLowerCase()} size={16} className="w-4 h-4" />;
  };

  const handleProblemClick = (problemId: string) => {
    navigate(`/coding-problems/${problemId}`);
  };

  const uniqueLanguages = [...new Set(problems.map(p => p.programming_language))];
  const uniqueSkills = [...new Set(problems.map(p => p.skill_name))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Icon name="loading" size={48} className="animate-spin text-brand mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading coding problems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center justify-center mb-4">
                <Icon name="code" size={48} className="text-brand mr-4" />
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                  Coding Problems
                </h1>
              </div>
              <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                Solve coding challenges, improve your programming skills, and get AI-powered feedback
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="lg:col-span-2">
                <div className="relative">
                  <Icon name="search" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    id="problemSearch"
                    name="problemSearch"
                    placeholder="Search problems, topics..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    autoComplete="off"
                  />
                </div>
              </div>

              {/* Difficulty Filter */}
              <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Difficulties</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>

              {/* Language Filter */}
              <Select value={languageFilter} onValueChange={setLanguageFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {uniqueLanguages.map(lang => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Skill Filter */}
              <Select value={skillFilter} onValueChange={setSkillFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Skill" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Skills</SelectItem>
                  {uniqueSkills.map(skill => (
                    <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Problems Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProblems.map((problem, index) => (
            <motion.div
              key={problem.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card 
                className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer group"
                onClick={() => handleProblemClick(problem.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-brand transition-colors">
                        {problem.question_title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getDifficultyColor(problem.difficulty_level)}>
                          {getDifficultyIcon(problem.difficulty_level)}
                          <span className="ml-1">{problem.difficulty_level.toUpperCase()}</span>
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          {getLanguageIcon(problem.programming_language)}
                          {problem.programming_language}
                        </Badge>
                      </div>
                    </div>
                    <Icon name="forward" className="w-5 h-5 text-gray-400 group-hover:text-brand transition-colors" />
                  </div>
                </CardHeader>
                
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                    {problem.question_description.substring(0, 150)}...
                  </p>
                  
                  {/* Topics */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {problem.topics.slice(0, 3).map((topic, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                    {problem.topics.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{problem.topics.length - 3} more
                      </Badge>
                    )}
                  </div>

                  {/* Statistics */}
                  {(problem.total_submissions || problem.avg_score || problem.success_rate) && (
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-200 dark:border-gray-700">
                      {problem.total_submissions && (
                        <div className="flex items-center gap-1">
                          <Icon name="trophy" className="w-3 h-3" />
                          {problem.total_submissions} solved
                        </div>
                      )}
                      {problem.avg_score && (
                        <div className="flex items-center gap-1">
                          <Icon name="star" className="w-3 h-3" />
                          {problem.avg_score.toFixed(1)}% avg
                        </div>
                      )}
                      {problem.success_rate && (
                        <div className="flex items-center gap-1">
                          <Icon name="target" className="w-3 h-3" />
                          {problem.success_rate.toFixed(1)}% pass
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredProblems.length === 0 && (
          <div className="text-center py-12">
            <Icon name="code" size={64} className="text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No problems found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try adjusting your filters or search terms
            </p>
          </div>
        )}
      </div>
    </div>
  );
};