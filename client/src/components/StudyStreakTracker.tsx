import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../config/supabase';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '../utils/iconManager';
import { motion } from 'framer-motion';

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  streakHistory: Array<{
    date: string;
    active: boolean;
    testsCount: number;
  }>;
  weeklyGoal: number;
  weeklyProgress: number;
}

interface StudyStreakTrackerProps {
  compact?: boolean;
}

const StudyStreakTracker = ({ compact = false }: StudyStreakTrackerProps) => {
  const { user } = useAuth();
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadStreakData();
    }
  }, [user]);

  const loadStreakData = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Load test data to calculate streaks
      const { data: scorecardsData } = await supabase
        .from('scorecards')
        .select('created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      const { data: practiceData } = await supabase
        .from('practice_results')
        .select('created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      const allTests = [
        ...(scorecardsData || []),
        ...(practiceData || [])
      ].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

      if (allTests.length === 0) {
        setStreakData({
          currentStreak: 0,
          longestStreak: 0,
          totalDays: 0,
          streakHistory: [],
          weeklyGoal: 5,
          weeklyProgress: 0
        });
        setIsLoading(false);
        return;
      }

      // Group tests by date
      const testsByDate = new Map<string, number>();
      allTests.forEach(test => {
        const date = new Date(test.created_at).toISOString().split('T')[0];
        testsByDate.set(date, (testsByDate.get(date) || 0) + 1);
      });

      // Generate last 30 days of streak history
      const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        const dateStr = date.toISOString().split('T')[0];
        return {
          date: dateStr,
          active: testsByDate.has(dateStr),
          testsCount: testsByDate.get(dateStr) || 0
        };
      });

      // Calculate current streak (from today backwards)
      let currentStreak = 0;
      const today = new Date().toISOString().split('T')[0];
      const todayIndex = last30Days.findIndex(d => d.date === today);
      
      for (let i = todayIndex; i >= 0; i--) {
        if (last30Days[i].active) {
          currentStreak++;
        } else {
          break;
        }
      }

      // Calculate longest streak in the 30-day period
      let longestStreak = 0;
      let tempStreak = 0;
      last30Days.forEach(day => {
        if (day.active) {
          tempStreak++;
          longestStreak = Math.max(longestStreak, tempStreak);
        } else {
          tempStreak = 0;
        }
      });

      // Calculate weekly progress (last 7 days)
      const last7Days = last30Days.slice(-7);
      const weeklyProgress = last7Days.filter(d => d.active).length;
      const weeklyGoal = 5; // Goal: 5 days per week

      // Total active days
      const totalDays = last30Days.filter(d => d.active).length;

      setStreakData({
        currentStreak,
        longestStreak,
        totalDays,
        streakHistory: last30Days,
        weeklyGoal,
        weeklyProgress
      });

    } catch (error) {
      console.error('Error loading streak data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStreakEmoji = (streak: number) => {
    if (streak === 0) return '😴';
    if (streak < 3) return '🔥';
    if (streak < 7) return '🚀';
    if (streak < 14) return '⭐';
    if (streak < 30) return '💎';
    return '👑';
  };

  const getStreakMessage = (streak: number) => {
    if (streak === 0) return "Start your learning journey today!";
    if (streak === 1) return "Great start! Keep it going!";
    if (streak < 7) return "You're building momentum!";
    if (streak < 14) return "Impressive consistency!";
    if (streak < 30) return "You're on fire! 🔥";
    return "Legendary streak! 👑";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Icon name="loading" size={20} className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (!streakData) {
    return null;
  }

  if (compact) {
    return (
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <span className="text-xl">{getStreakEmoji(streakData.currentStreak)}</span>
            Study Streak
          </h3>
          <Badge variant={streakData.currentStreak > 0 ? "default" : "secondary"}>
            {streakData.currentStreak} days
          </Badge>
        </div>
        
        <div className="grid grid-cols-7 gap-1 mb-3">
          {streakData.streakHistory.slice(-7).map((day, index) => (
            <div
              key={index}
              className={`w-6 h-6 rounded-sm flex items-center justify-center text-xs ${
                day.active 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-200 text-gray-500'
              }`}
              title={`${day.date}: ${day.testsCount} tests`}
            >
              {new Date(day.date).getDate()}
            </div>
          ))}
        </div>

        <div className="text-xs text-gray-600">
          {getStreakMessage(streakData.currentStreak)}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <span className="text-2xl">{getStreakEmoji(streakData.currentStreak)}</span>
        Study Streak Tracker
      </h2>

      {/* Current Streak Highlight */}
      <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
        <div className="text-center">
          <div className="text-4xl font-bold text-orange-600 mb-2">
            {streakData.currentStreak}
          </div>
          <div className="text-lg font-semibold text-gray-900 mb-1">
            Current Streak
          </div>
          <div className="text-sm text-gray-600">
            {getStreakMessage(streakData.currentStreak)}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-3 bg-blue-50 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">
            {streakData.longestStreak}
          </div>
          <div className="text-sm text-gray-600">Longest Streak</div>
        </div>
        
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <div className="text-2xl font-bold text-green-600">
            {streakData.totalDays}
          </div>
          <div className="text-sm text-gray-600">Active Days (30d)</div>
        </div>
        
        <div className="text-center p-3 bg-purple-50 rounded-lg">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round((streakData.totalDays / 30) * 100)}%
          </div>
          <div className="text-sm text-gray-600">Consistency</div>
        </div>
      </div>

      {/* Weekly Goal Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-900">Weekly Goal</h3>
          <span className="text-sm text-gray-600">
            {streakData.weeklyProgress}/{streakData.weeklyGoal} days
          </span>
        </div>
        <Progress 
          value={(streakData.weeklyProgress / streakData.weeklyGoal) * 100} 
          className="h-3"
        />
        <div className="text-xs text-gray-500 mt-1">
          {streakData.weeklyProgress >= streakData.weeklyGoal 
            ? "🎉 Weekly goal achieved!" 
            : `${streakData.weeklyGoal - streakData.weeklyProgress} more days to reach your goal`
          }
        </div>
      </div>

      {/* 30-Day Calendar */}
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900 mb-3">Last 30 Days</h3>
        <div className="grid grid-cols-10 gap-2">
          {streakData.streakHistory.map((day, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.02 }}
              className={`w-8 h-8 rounded-sm flex items-center justify-center text-xs font-medium transition-all hover:scale-110 ${
                day.active 
                  ? day.testsCount > 3 
                    ? 'bg-green-600 text-white' 
                    : day.testsCount > 1 
                    ? 'bg-green-500 text-white'
                    : 'bg-green-400 text-white'
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
              }`}
              title={`${day.date}: ${day.testsCount} tests`}
            >
              {new Date(day.date).getDate()}
            </motion.div>
          ))}
        </div>
        
        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-gray-200 rounded-sm"></div>
            <span>No activity</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
            <span>1 test</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
            <span>2-3 tests</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
            <span>4+ tests</span>
          </div>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
        <div className="text-sm text-gray-700">
          {streakData.currentStreak === 0 
            ? "💪 Ready to start a new streak? Take a test today!"
            : streakData.currentStreak < 7
            ? "🎯 Keep going! Consistency is key to mastering new skills."
            : "🌟 Amazing dedication! You're building excellent learning habits."
          }
        </div>
      </div>
    </Card>
  );
};

export default StudyStreakTracker;