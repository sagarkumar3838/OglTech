import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { TechIcon } from '../utils/techIcons';
import { 
  Search, 
  Filter, 
  Star, 
  TrendingUp, 
  DollarSign, 
  ArrowRight,
  CheckCircle,
  Target,
  Briefcase
} from 'lucide-react';

interface Career {
  id: string;
  name: string;
  description: string;
  required_skills: string[];
  difficulty_level: string;
  average_salary_range: string;
  job_market_demand: string;
  growth_projection: string;
  typical_responsibilities: string[];
  career_path_progression: string[];
  created_at: string;
}

const CareerSelection: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [careers, setCareers] = useState<Career[]>([]);
  const [filteredCareers, setFilteredCareers] = useState<Career[]>([]);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    loadCareers();
  }, [user, navigate]);

  useEffect(() => {
    filterCareers();
  }, [careers, searchTerm, difficultyFilter]);

  const loadCareers = async () => {
    try {
      setLoading(true);
      
      const { data: careersData, error } = await supabase
        .from('careers')
        .select('*')
        .order('name');

      if (error) throw error;

      setCareers(careersData || []);
    } catch (error) {
      console.error('Error loading careers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCareers = () => {
    let filtered = careers;

    if (searchTerm) {
      filtered = filtered.filter(career =>
        career.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        career.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        career.required_skills.some(skill => 
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }

    if (difficultyFilter !== 'all') {
      filtered = filtered.filter(career => 
        career.difficulty_level.toLowerCase() === difficultyFilter.toLowerCase()
      );
    }

    setFilteredCareers(filtered);
  };

  const handleCareerSelect = (careerId: string) => {
    setSelectedCareer(careerId);
  };

  const handleConfirmSelection = async () => {
    if (!selectedCareer || !user) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          career_id: selectedCareer,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (error) throw error;

      navigate('/career-recommendations');
    } catch (error) {
      console.error('Error saving career selection:', error);
      alert('Error saving your selection. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800 border-green-200';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'advanced': return 'bg-red-100 text-red-800 border-red-200';
      case 'expert': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDemandColor = (demand: string) => {
    switch (demand.toLowerCase()) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white">Loading career paths...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Choose Your Career Path
          </h1>
          <p className="text-gray-300 text-lg">
            Select a career that aligns with your goals and interests
          </p>
        </div>

        <div className="mb-8 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search careers, skills, or technologies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder-gray-400"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="text-gray-400 w-5 h-5" />
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="bg-white/10 border border-white/20 rounded-md px-3 py-2 text-white"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredCareers.map((career) => (
            <Card
              key={career.id}
              onClick={() => handleCareerSelect(career.id)}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                selectedCareer === career.id
                  ? 'ring-2 ring-purple-500 bg-purple-50 dark:bg-purple-900/20'
                  : 'glass-card border-white/10 hover:border-purple-500/50'
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-bold text-white mb-2">
                      {career.name}
                    </CardTitle>
                    <Badge className={`${getDifficultyColor(career.difficulty_level)} border`}>
                      {career.difficulty_level}
                    </Badge>
                  </div>
                  {selectedCareer === career.id && (
                    <CheckCircle className="w-6 h-6 text-purple-500" />
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-gray-300 text-sm line-clamp-3">
                  {career.description}
                </p>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <span className="text-gray-300 text-xs">
                      {career.average_salary_range || 'Varies'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className={`w-4 h-4 ${getDemandColor(career.job_market_demand)}`} />
                    <span className={`text-xs ${getDemandColor(career.job_market_demand)}`}>
                      {career.job_market_demand || 'Unknown'} Demand
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-400 mb-2">
                    Key Skills:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {career.required_skills?.slice(0, 4).map((skill, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <TechIcon name={skill.toLowerCase()} size={16} />
                        <Badge variant="outline" className="text-xs border-white/20 text-gray-300">
                          {skill}
                        </Badge>
                      </div>
                    ))}
                    {career.required_skills?.length > 4 && (
                      <Badge variant="outline" className="text-xs border-white/20 text-gray-300">
                        +{career.required_skills.length - 4} more
                      </Badge>
                    )}
                  </div>
                </div>

                {career.growth_projection && (
                  <div className="flex items-center gap-2 text-xs">
                    <TrendingUp className="w-3 h-3 text-blue-400" />
                    <span className="text-blue-300">{career.growth_projection}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCareers.length === 0 && (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No careers found</h3>
            <p className="text-gray-400">
              Try adjusting your search terms or filters
            </p>
          </div>
        )}

        {selectedCareer && (
          <Card className="glass-card border-purple-500/50 bg-purple-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Star className="w-5 h-5 text-purple-400" />
                Selected Career Path
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const career = careers.find(c => c.id === selectedCareer);
                if (!career) return null;

                return (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{career.name}</h3>
                      <p className="text-gray-300">{career.description}</p>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <Button
                        onClick={handleConfirmSelection}
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-medium"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Processing...
                          </>
                        ) : (
                          <>
                            Continue with {career.name}
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        )}

        <div className="flex justify-center gap-4 mt-8">
          <Button
            variant="outline"
            onClick={() => navigate('/onboarding')}
            className="border-white/20 text-gray-300 hover:bg-white/10"
          >
            Back to Setup
          </Button>
          
          {!selectedCareer && (
            <Button
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              Skip for Now
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareerSelection;