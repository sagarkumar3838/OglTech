import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { AdminLayout } from '../components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '../utils/iconManager';
import { TechIcon } from '../utils/techIcons';
import { motion, AnimatePresence } from 'framer-motion';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'skill' | 'streak' | 'score' | 'milestone' | 'special';
  requirement: number;
  current_progress: number;
  is_unlocked: boolean;
  unlocked_at?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  skill?: string;
}

interface UserStats {
  total_achievements: number;
  total_points: number;
  completion_rate: number;
  recent_unlocks: Achievement[];
}

const Achievements = () => {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    setIsLoading(true);
    try {
      // Load user's scorecard data to calculate achievements
      const { data: scorecards, error: scorecardsError } = await supabase
        .from('scorecards')
        .select('*')
        .eq('user_id', user?.id);

      if (scorecardsError) {
        console.error('Error loading scorecards:', scorecardsError);
        return;
      }

      // Calculate user statistics
      const totalTests = scorecards?.length || 0;
      const averageScore = totalTests > 0 
        ? Math.round(scorecards.reduce((sum, card) => sum + card.overall_score, 0) / totalTests)
        : 0;
      const skillsCount = new Set(scorecards?.map(card => card.skill)).size;
      const perfectScores = scorecards?.filter(card => card.overall_score === 100).length || 0;

      // Define achievement templates
      const achievementTemplates: Omit<Achievement, 'id' | 'current_progress' | 'is_unlocked' | 'unlocked_at'>[] = [
        // Skill Achievements
        {
          title: 'First Steps',
          description: 'Complete your first skill assessment',
          icon: 'target',
          category: 'milestone',
          requirement: 1,
          rarity: 'common',
          points: 10
        },
        {
          title: 'Skill Explorer',
          description: 'Complete assessments in 5 different skills',
          icon: 'compass',
          category: 'skill',
          requirement: 5,
          rarity: 'common',
          points: 25
        },
        {
          title: 'Polyglot',
          description: 'Complete assessments in 10 different skills',
          icon: 'globe',
          category: 'skill',
          requirement: 10,
          rarity: 'rare',
          points: 50
        },
        {
          title: 'Master of All',
          description: 'Complete assessments in 20 different skills',
          icon: 'crown',
          category: 'skill',
          requirement: 20,
          rarity: 'legendary',
          points: 100
        },

        // Score Achievements
        {
          title: 'Perfect Score',
          description: 'Achieve a 100% score on any assessment',
          icon: 'star',
          category: 'score',
          requirement: 1,
          rarity: 'rare',
          points: 30
        },
        {
          title: 'Perfectionist',
          description: 'Achieve 5 perfect scores',
          icon: 'diamond',
          category: 'score',
          requirement: 5,
          rarity: 'epic',
          points: 75
        },
        {
          title: 'Flawless Victory',
          description: 'Achieve 10 perfect scores',
          icon: 'trophy',
          category: 'score',
          requirement: 10,
          rarity: 'legendary',
          points: 150
        },

        // Milestone Achievements
        {
          title: 'Getting Started',
          description: 'Complete 5 assessments',
          icon: 'play',
          category: 'milestone',
          requirement: 5,
          rarity: 'common',
          points: 15
        },
        {
          title: 'Dedicated Learner',
          description: 'Complete 25 assessments',
          icon: 'book',
          category: 'milestone',
          requirement: 25,
          rarity: 'rare',
          points: 40
        },
        {
          title: 'Assessment Master',
          description: 'Complete 50 assessments',
          icon: 'graduation-cap',
          category: 'milestone',
          requirement: 50,
          rarity: 'epic',
          points: 80
        },
        {
          title: 'Century Club',
          description: 'Complete 100 assessments',
          icon: 'medal',
          category: 'milestone',
          requirement: 100,
          rarity: 'legendary',
          points: 200
        },

        // Special Achievements
        {
          title: 'High Achiever',
          description: 'Maintain an average score above 80%',
          icon: 'trending-up',
          category: 'special',
          requirement: 80,
          rarity: 'rare',
          points: 60
        },
        {
          title: 'Excellence',
          description: 'Maintain an average score above 90%',
          icon: 'award',
          category: 'special',
          requirement: 90,
          rarity: 'epic',
          points: 100
        }
      ];

      // Calculate progress and unlock status for each achievement
      const processedAchievements: Achievement[] = achievementTemplates.map((template, index) => {
        let currentProgress = 0;
        let isUnlocked = false;

        switch (template.category) {
          case 'milestone':
            if (template.title === 'First Steps') {
              currentProgress = Math.min(totalTests, template.requirement);
            } else {
              currentProgress = Math.min(totalTests, template.requirement);
            }
            break;
          case 'skill':
            currentProgress = Math.min(skillsCount, template.requirement);
            break;
          case 'score':
            currentProgress = Math.min(perfectScores, template.requirement);
            break;
          case 'special':
            if (template.title.includes('average score')) {
              currentProgress = averageScore;
            }
            break;
        }

        isUnlocked = currentProgress >= template.requirement;

        return {
          ...template,
          id: `achievement_${index}`,
          current_progress: currentProgress,
          is_unlocked: isUnlocked,
          unlocked_at: isUnlocked ? new Date().toISOString() : undefined
        };
      });

      setAchievements(processedAchievements);

      // Calculate user stats
      const unlockedAchievements = processedAchievements.filter(a => a.is_unlocked);
      const totalPoints = unlockedAchievements.reduce((sum, a) => sum + a.points, 0);
      const completionRate = Math.round((unlockedAchievements.length / processedAchievements.length) * 100);

      setUserStats({
        total_achievements: unlockedAchievements.length,
        total_points: totalPoints,
        completion_rate: completionRate,
        recent_unlocks: unlockedAchievements.slice(-3)
      });

    } catch (error) {
      console.error('Error loading achievements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return '⚪';
      case 'rare': return '🔵';
      case 'epic': return '🟣';
      case 'legendary': return '🟡';
      default: return '⚪';
    }
  };

  const categories = [
    { id: 'all', name: 'All', icon: 'grid' },
    { id: 'milestone', name: 'Milestones', icon: 'flag' },
    { id: 'skill', name: 'Skills', icon: 'book' },
    { id: 'score', name: 'Scores', icon: 'target' },
    { id: 'special', name: 'Special', icon: 'star' }
  ];

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Icon name="loading" size={32} className="animate-spin text-blue-500" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6 p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🏆 Achievements</h1>
          <p className="text-gray-600">Track your progress and unlock rewards!</p>
        </div>

        {/* User Stats */}
        {userStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 text-center bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {userStats.total_achievements}
              </div>
              <div className="text-gray-600">Achievements Unlocked</div>
            </Card>
            
            <Card className="p-6 text-center bg-gradient-to-br from-green-50 to-green-100">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {userStats.total_points}
              </div>
              <div className="text-gray-600">Total Points</div>
            </Card>
            
            <Card className="p-6 text-center bg-gradient-to-br from-purple-50 to-purple-100">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {userStats.completion_rate}%
              </div>
              <div className="text-gray-600">Completion Rate</div>
            </Card>
            
            <Card className="p-6 text-center bg-gradient-to-br from-yellow-50 to-yellow-100">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {achievements.filter(a => !a.is_unlocked).length}
              </div>
              <div className="text-gray-600">To Unlock</div>
            </Card>
          </div>
        )}

        {/* Recent Unlocks */}
        {userStats?.recent_unlocks && userStats.recent_unlocks.length > 0 && (
          <Card className="p-6 mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Icon name="clock" size={20} />
              Recent Unlocks
            </h2>
            <div className="flex gap-4 overflow-x-auto">
              {userStats.recent_unlocks.map(achievement => (
                <motion.div
                  key={achievement.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex-shrink-0 p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border-2 border-green-200"
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">
                      <Icon name={achievement.icon} size={24} className="text-green-600" />
                    </div>
                    <div className="font-semibold text-green-800">{achievement.title}</div>
                    <div className="text-xs text-green-600">+{achievement.points} pts</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        )}

        {/* Category Filter */}
        <Card className="p-6">
          <div className="flex gap-2 flex-wrap">
            {categories.map(category => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="flex items-center gap-2"
              >
                <Icon name={category.icon} size={16} />
                {category.name}
              </Button>
            ))}
          </div>
        </Card>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredAchievements.map((achievement, index) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`p-6 h-full transition-all duration-300 ${
                  achievement.is_unlocked 
                    ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg' 
                    : 'bg-gray-50 border-gray-200 opacity-75'
                }`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-full ${
                      achievement.is_unlocked ? 'bg-green-200' : 'bg-gray-200'
                    }`}>
                      <Icon 
                        name={achievement.icon} 
                        size={24} 
                        className={achievement.is_unlocked ? 'text-green-600' : 'text-gray-400'} 
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`text-xs ${getRarityColor(achievement.rarity)}`}>
                        {getRarityIcon(achievement.rarity)} {achievement.rarity}
                      </Badge>
                      {achievement.is_unlocked && (
                        <Badge className="text-xs bg-green-100 text-green-700">
                          ✓ Unlocked
                        </Badge>
                      )}
                    </div>
                  </div>

                  <h3 className={`text-lg font-bold mb-2 ${
                    achievement.is_unlocked ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {achievement.title}
                  </h3>
                  
                  <p className={`text-sm mb-4 ${
                    achievement.is_unlocked ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    {achievement.description}
                  </p>

                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className={achievement.is_unlocked ? 'text-gray-700' : 'text-gray-400'}>
                        Progress
                      </span>
                      <span className={achievement.is_unlocked ? 'text-gray-700' : 'text-gray-400'}>
                        {Math.min(achievement.current_progress, achievement.requirement)}/{achievement.requirement}
                      </span>
                    </div>
                    <Progress 
                      value={(Math.min(achievement.current_progress, achievement.requirement) / achievement.requirement) * 100}
                      className="h-2"
                    />
                  </div>

                  {/* Points */}
                  <div className="flex justify-between items-center">
                    <span className={`text-sm font-medium ${
                      achievement.is_unlocked ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      {achievement.points} points
                    </span>
                    {achievement.skill && (
                      <div className="flex items-center gap-1">
                        <TechIcon name={achievement.skill.toLowerCase()} size={16} />
                        <span className="text-xs text-gray-500">{achievement.skill}</span>
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {filteredAchievements.length === 0 && (
          <Card className="p-12 text-center">
            <Icon name="trophy" size={48} className="text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-500 mb-2">No achievements found</h3>
            <p className="text-gray-400">Try selecting a different category or start completing assessments!</p>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export default Achievements;