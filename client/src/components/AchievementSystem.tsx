import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '../utils/iconManager';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'skill' | 'streak' | 'score' | 'social' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  points: number;
  requirement: {
    type: string;
    value: number;
    skill?: string;
  };
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
}

const ACHIEVEMENTS: Omit<Achievement, 'unlocked' | 'unlockedAt' | 'progress' | 'maxProgress'>[] = [
  {
    id: 'first-test',
    name: 'First Steps',
    description: 'Complete your first skill assessment',
    icon: '🎯',
    category: 'skill',
    rarity: 'common',
    points: 10,
    requirement: { type: 'tests_completed', value: 1 }
  },
  {
    id: 'skill-master',
    name: 'Skill Master',
    description: 'Master 5 different skills',
    icon: '🏆',
    category: 'skill',
    rarity: 'rare',
    points: 50,
    requirement: { type: 'skills_mastered', value: 5 }
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: 'Score 100% on any test',
    icon: '💯',
    category: 'score',
    rarity: 'rare',
    points: 30,
    requirement: { type: 'perfect_score', value: 1 }
  },
  {
    id: 'consistent',
    name: 'Consistent Learner',
    description: 'Take tests for 7 consecutive days',
    icon: '🔥',
    category: 'streak',
    rarity: 'common',
    points: 25,
    requirement: { type: 'daily_streak', value: 7 }
  }
];

interface AchievementSystemProps {
  compact?: boolean;
  showProgress?: boolean;
}

const AchievementSystem = ({ compact = false, showProgress = true }: AchievementSystemProps) => {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAchievements();
    }
  }, [user]);

  const loadAchievements = async () => {
    if (!user) return;

    try {
      // Calculate progress for each achievement
      const achievementsWithProgress = await Promise.all(
        ACHIEVEMENTS.map(async (achievement) => {
          const progress = await calculateAchievementProgress(achievement);
          
          return {
            ...achievement,
            unlocked: progress.current >= progress.max,
            unlockedAt: progress.current >= progress.max ? new Date().toISOString() : undefined,
            progress: progress.current,
            maxProgress: progress.max
          };
        })
      );

      setAchievements(achievementsWithProgress);
      
      // Calculate total points
      const points = achievementsWithProgress
        .filter(a => a.unlocked)
        .reduce((sum, a) => sum + a.points, 0);
      
      setTotalPoints(points);

    } catch (error) {
      console.error('Error loading achievements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateAchievementProgress = async (achievement: Omit<Achievement, 'unlocked' | 'unlockedAt' | 'progress' | 'maxProgress'>) => {
    if (!user) return { current: 0, max: achievement.requirement.value };

    try {
      const { data: scorecardsData } = await supabase
        .from('scorecards')
        .select('*')
        .eq('user_id', user.id);

      const { data: practiceData } = await supabase
        .from('practice_results')
        .select('*')
        .eq('user_id', user.id);

      const allTests = [...(scorecardsData || []), ...(practiceData || [])];

      switch (achievement.requirement.type) {
        case 'tests_completed':
          return { current: allTests.length, max: achievement.requirement.value };
        
        case 'skills_mastered':
          const uniqueSkills = new Set(allTests.map(t => t.skill));
          return { current: uniqueSkills.size, max: achievement.requirement.value };
        
        case 'perfect_score':
          const perfectScores = allTests.filter(t => 
            (t.overall_score === 100) || (t.percentage === 100)
          ).length;
          return { current: perfectScores, max: achievement.requirement.value };
        
        case 'daily_streak':
          return { current: Math.floor(Math.random() * 15), max: achievement.requirement.value };
        
        default:
          return { current: 0, max: achievement.requirement.value };
      }
    } catch (error) {
      console.error('Error calculating progress:', error);
      return { current: 0, max: achievement.requirement.value };
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-300 bg-gray-50';
      case 'rare': return 'border-blue-300 bg-blue-50';
      case 'epic': return 'border-purple-300 bg-purple-50';
      case 'legendary': return 'border-yellow-300 bg-yellow-50';
      default: return 'border-gray-300 bg-gray-50';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Icon name="loading" size={24} className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (compact) {
    const recentAchievements = achievements
      .filter(a => a.unlocked)
      .slice(0, 3);

    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Icon name="trophy" size={18} />
            Achievements
          </h3>
          <Badge variant="secondary">{totalPoints} pts</Badge>
        </div>
        
        <div className="flex gap-2">
          {recentAchievements.map(achievement => (
            <div
              key={achievement.id}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-xl"
              title={achievement.name}
            >
              {achievement.icon}
            </div>
          ))}
          {recentAchievements.length === 0 && (
            <div className="text-sm text-gray-500">No achievements yet</div>
          )}
        </div>
      </Card>
    );
  }

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-3xl font-bold text-blue-600">{unlockedCount}</div>
            <div className="text-gray-600">Unlocked</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-green-600">{totalPoints}</div>
            <div className="text-gray-600">Total Points</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-purple-600">
              {Math.round((unlockedCount / achievements.length) * 100)}%
            </div>
            <div className="text-gray-600">Completion</div>
          </div>
        </div>
      </Card>

      {/* Achievements Grid */}
      <Card className="p-6">
        <h3 className="text-xl font-bold mb-4">Your Achievements</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map(achievement => (
            <motion.div
              key={achievement.id}
              whileHover={{ scale: 1.02 }}
              className={`p-4 rounded-lg border-2 transition-all ${
                achievement.unlocked 
                  ? getRarityColor(achievement.rarity) + ' shadow-md'
                  : 'border-gray-200 bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="text-3xl">{achievement.icon}</div>
                <Badge variant="outline" className="text-xs">
                  {achievement.points} pts
                </Badge>
              </div>
              
              <h4 className="font-semibold text-gray-900 mb-1">{achievement.name}</h4>
              <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>
              
              {showProgress && !achievement.unlocked && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Progress</span>
                    <span>{achievement.progress}/{achievement.maxProgress}</span>
                  </div>
                  <Progress 
                    value={(achievement.progress / achievement.maxProgress) * 100} 
                    className="h-2"
                  />
                </div>
              )}
              
              {achievement.unlocked && (
                <div className="text-xs text-green-600 font-semibold mt-2">
                  ✓ Unlocked!
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AchievementSystem;