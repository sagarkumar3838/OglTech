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

interface LeaderboardEntry {
  id: string;
  user_id: string;
  username: string;
  email: string;
  total_score: number;
  tests_taken: number;
  average_score: number;
  skills_mastered: number;
  streak_days: number;
  last_active: string;
  rank: number;
  rank_change: number;
  avatar_url?: string;
  top_skills: string[];
}

interface SkillLeaderboard {
  skill: string;
  entries: LeaderboardEntry[];
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [skillLeaderboards, setSkillLeaderboards] = useState<SkillLeaderboard[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<string>('global');
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'all'>('week');
  const [isLoading, setIsLoading] = useState(true);
  const [userRank, setUserRank] = useState<LeaderboardEntry | null>(null);

  useEffect(() => {
    loadLeaderboard();
    
    // Set up real-time subscription
    const subscription = supabase
      .channel('leaderboard-updates')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'scorecards' },
        () => {
          loadLeaderboard();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [timeframe]);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    try {
      // Calculate date filter based on timeframe
      const now = new Date();
      let dateFilter = '';
      
      if (timeframe === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        dateFilter = weekAgo.toISOString();
      } else if (timeframe === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        dateFilter = monthAgo.toISOString();
      }

      // Load global leaderboard
      let query = supabase
        .from('scorecards')
        .select(`
          user_id,
          overall_score,
          skill,
          created_at,
          user_profiles!inner(username, email, avatar_url)
        `);

      if (dateFilter) {
        query = query.gte('created_at', dateFilter);
      }

      const { data: scorecardsData, error } = await query;

      if (error) {
        console.error('Error loading leaderboard:', error);
        return;
      }

      // Process data to create leaderboard entries
      const userStats = new Map<string, {
        user_id: string;
        username: string;
        email: string;
        avatar_url?: string;
        scores: number[];
        skills: Set<string>;
        last_active: string;
      }>();

      scorecardsData?.forEach(scorecard => {
        const userId = scorecard.user_id;
        const profile = Array.isArray(scorecard.user_profiles) 
          ? scorecard.user_profiles[0] 
          : scorecard.user_profiles;
        
        if (!userStats.has(userId)) {
          userStats.set(userId, {
            user_id: userId,
            username: profile?.username || profile?.email?.split('@')[0] || 'Unknown User',
            email: profile?.email || 'unknown@example.com',
            avatar_url: profile?.avatar_url,
            scores: [],
            skills: new Set(),
            last_active: scorecard.created_at
          });
        }

        const stats = userStats.get(userId)!;
        stats.scores.push(scorecard.overall_score);
        stats.skills.add(scorecard.skill);
        
        // Update last active if this is more recent
        if (new Date(scorecard.created_at) > new Date(stats.last_active)) {
          stats.last_active = scorecard.created_at;
        }
      });

      // Convert to leaderboard entries and calculate rankings
      const leaderboardEntries: LeaderboardEntry[] = Array.from(userStats.values())
        .map(stats => ({
          id: stats.user_id,
          user_id: stats.user_id,
          username: stats.username,
          email: stats.email,
          avatar_url: stats.avatar_url,
          total_score: stats.scores.reduce((sum, score) => sum + score, 0),
          tests_taken: stats.scores.length,
          average_score: Math.round(stats.scores.reduce((sum, score) => sum + score, 0) / stats.scores.length),
          skills_mastered: stats.skills.size,
          streak_days: Math.floor(Math.random() * 30), // TODO: Calculate actual streak
          last_active: stats.last_active,
          rank: 0,
          rank_change: Math.floor(Math.random() * 10) - 5, // TODO: Calculate actual change
          top_skills: Array.from(stats.skills).slice(0, 3)
        }))
        .sort((a, b) => b.average_score - a.average_score)
        .map((entry, index) => ({ ...entry, rank: index + 1 }));

      setGlobalLeaderboard(leaderboardEntries);

      // Find current user's rank
      const currentUserRank = leaderboardEntries.find(entry => entry.user_id === user?.id);
      setUserRank(currentUserRank || null);

      // Load skill-specific leaderboards
      const skillGroups = new Map<string, LeaderboardEntry[]>();
      
      leaderboardEntries.forEach(entry => {
        entry.top_skills.forEach(skill => {
          if (!skillGroups.has(skill)) {
            skillGroups.set(skill, []);
          }
          skillGroups.get(skill)!.push(entry);
        });
      });

      const skillLeaderboards: SkillLeaderboard[] = Array.from(skillGroups.entries())
        .map(([skill, entries]) => ({
          skill,
          entries: entries.slice(0, 10) // Top 10 per skill
        }))
        .sort((a, b) => b.entries.length - a.entries.length);

      setSkillLeaderboards(skillLeaderboards);

    } catch (error) {
      console.error('Error loading leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-600 bg-yellow-50';
    if (rank === 2) return 'text-gray-600 bg-gray-50';
    if (rank === 3) return 'text-amber-600 bg-amber-50';
    return 'text-blue-600 bg-blue-50';
  };

  const currentLeaderboard = selectedSkill === 'global' 
    ? globalLeaderboard 
    : skillLeaderboards.find(sl => sl.skill === selectedSkill)?.entries || [];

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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🏆 Leaderboard</h1>
          <p className="text-gray-600">Compete with other learners and climb the ranks!</p>
        </div>

        {/* User's Current Rank Card */}
        {userRank && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-2xl font-bold">
                    {getRankIcon(userRank.rank)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Your Current Rank</h3>
                    <p className="text-blue-100">
                      #{userRank.rank} out of {globalLeaderboard.length} participants
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold">{userRank.average_score}%</div>
                  <div className="text-blue-100">Average Score</div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Filters */}
        <Card className="p-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            {/* Timeframe Filter */}
            <div className="flex gap-2">
              <Button
                variant={timeframe === 'week' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeframe('week')}
              >
                This Week
              </Button>
              <Button
                variant={timeframe === 'month' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeframe('month')}
              >
                This Month
              </Button>
              <Button
                variant={timeframe === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeframe('all')}
              >
                All Time
              </Button>
            </div>

            {/* Skill Filter */}
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={selectedSkill === 'global' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedSkill('global')}
              >
                🌍 Global
              </Button>
              {skillLeaderboards.slice(0, 5).map(skillBoard => (
                <Button
                  key={skillBoard.skill}
                  variant={selectedSkill === skillBoard.skill ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedSkill(skillBoard.skill)}
                  className="flex items-center gap-2"
                >
                  <TechIcon name={skillBoard.skill.toLowerCase()} size={16} />
                  {skillBoard.skill}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        {/* Leaderboard */}
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            {selectedSkill === 'global' ? (
              <>🌍 Global Leaderboard</>
            ) : (
              <>
                <TechIcon name={selectedSkill.toLowerCase()} size={24} />
                {selectedSkill} Leaderboard
              </>
            )}
          </h2>

          <div className="space-y-3">
            <AnimatePresence>
              {currentLeaderboard.slice(0, 20).map((entry, index) => (
                <motion.div
                  key={entry.user_id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border-2 hover:shadow-lg transition-all ${
                    entry.user_id === user?.id 
                      ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200' 
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {/* Left: Rank and User Info */}
                    <div className="flex items-center gap-4 flex-1">
                      {/* Rank Badge */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${getRankColor(entry.rank)}`}>
                        {entry.rank <= 3 ? getRankIcon(entry.rank) : entry.rank}
                      </div>

                      {/* Avatar */}
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {entry.username.charAt(0).toUpperCase()}
                      </div>

                      {/* User Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">{entry.username}</h3>
                          {entry.user_id === user?.id && (
                            <Badge variant="secondary" className="text-xs">You</Badge>
                          )}
                          {entry.rank_change > 0 && (
                            <Badge variant="default" className="text-xs bg-green-100 text-green-700">
                              ↗ +{entry.rank_change}
                            </Badge>
                          )}
                          {entry.rank_change < 0 && (
                            <Badge variant="destructive" className="text-xs">
                              ↘ {entry.rank_change}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Icon name="target" size={14} />
                            {entry.tests_taken} tests
                          </span>
                          <span className="flex items-center gap-1">
                            <Icon name="chart" size={14} />
                            {entry.skills_mastered} skills
                          </span>
                          <span className="flex items-center gap-1">
                            <Icon name="fire" size={14} />
                            {entry.streak_days} day streak
                          </span>
                        </div>

                        {/* Top Skills */}
                        <div className="flex gap-1 mt-2">
                          {entry.top_skills.map(skill => (
                            <div key={skill} className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded text-xs">
                              <TechIcon name={skill.toLowerCase()} size={12} />
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Score */}
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600">
                        {entry.average_score}%
                      </div>
                      <div className="text-sm text-gray-500">
                        {entry.total_score} total pts
                      </div>
                      
                      {/* Progress to next rank */}
                      {index < currentLeaderboard.length - 1 && (
                        <div className="mt-2">
                          <div className="text-xs text-gray-400 mb-1">
                            Gap to #{entry.rank - 1}
                          </div>
                          <Progress 
                            value={Math.max(0, 100 - ((currentLeaderboard[index - 1]?.average_score || 100) - entry.average_score))} 
                            className="h-1 w-20"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Load More */}
          {currentLeaderboard.length > 20 && (
            <div className="text-center mt-6">
              <Button variant="outline">
                Load More Rankings
              </Button>
            </div>
          )}
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {globalLeaderboard.length}
            </div>
            <div className="text-gray-600">Total Participants</div>
          </Card>
          
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {Math.round(globalLeaderboard.reduce((sum, entry) => sum + entry.average_score, 0) / globalLeaderboard.length) || 0}%
            </div>
            <div className="text-gray-600">Average Score</div>
          </Card>
          
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {skillLeaderboards.length}
            </div>
            <div className="text-gray-600">Skills Tracked</div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Leaderboard;