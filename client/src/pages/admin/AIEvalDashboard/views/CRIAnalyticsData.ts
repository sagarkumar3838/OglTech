import { supabase } from '../../../../config/supabase';

export interface SkillStat   { skill: string; count: number; }
export interface LevelStat   { level: string; count: number; }
export interface TypeStat    { type: string; count: number; }
export interface MonthStat   { month: string; count: number; }
export interface CareerStat  { name: string; level: string; skillCount: number; }
export interface ScoringCfg  {
  config_name: string; mf_factor: number;
  balance_factor: number; composite_weight: number;
  is_active: boolean; description: string | null;
}

export interface CRIAnalytics {
  totalQuestions: number;
  activeQuestions: number;
  avgPoints: number;
  skillStats: SkillStat[];
  levelStats: LevelStat[];
  typeStats: TypeStat[];
  monthStats: MonthStat[];
  careers: CareerStat[];
  scoringConfig: ScoringCfg | null;
  // ai_eval tables — empty until data is added
  totalSessions: number;
  totalResults: number;
  totalWarnings: number;
  avgCriScore: number | null;
  completionRate: number | null;
}

export async function fetchCRIAnalytics(): Promise<CRIAnalytics> {
  const [pqRes, careersRes, configRes, sessRes, resultsRes, warnRes] = await Promise.all([
    supabase.from('practice_questions')
      .select('skill,level,question_type,difficulty_score,points,is_active,created_at'),
    supabase.from('careers').select('name,experience_level,skills'),
    supabase.from('ai_eval_scoring_config').select('*').eq('is_active', true).limit(1),
    supabase.from('ai_eval_assessment_sessions').select('id', { count: 'exact', head: true }),
    supabase.from('ai_eval_results').select('cri_score,completion_status', { count: 'exact' }),
    supabase.from('ai_eval_warnings').select('id', { count: 'exact', head: true }),
  ]);

  const rows = pqRes.data ?? [];

  // Skill counts
  const skillMap: Record<string, number> = {};
  const levelMap: Record<string, number> = {};
  const typeMap:  Record<string, number> = {};
  const monthMap: Record<string, number> = {};
  let totalPoints = 0;
  let activeCount = 0;

  rows.forEach(r => {
    skillMap[r.skill]        = (skillMap[r.skill] ?? 0) + 1;
    levelMap[r.level]        = (levelMap[r.level] ?? 0) + 1;
    typeMap[r.question_type] = (typeMap[r.question_type] ?? 0) + 1;
    totalPoints += r.points ?? 0;
    if (r.is_active) activeCount++;
    const m = r.created_at?.slice(0, 7);
    if (m) monthMap[m] = (monthMap[m] ?? 0) + 1;
  });

  const skillStats = Object.entries(skillMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([skill, count]) => ({ skill, count }));

  const levelStats = Object.entries(levelMap)
    .map(([level, count]) => ({ level, count }))
    .sort((a, b) => b.count - a.count);

  const typeStats = Object.entries(typeMap)
    .map(([type, count]) => ({ type, count }));

  const monthStats = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  // CRI results analytics
  const resultRows = resultsRes.data ?? [];
  const criScores = resultRows
    .map(r => r.cri_score)
    .filter((s): s is number => s !== null && s !== undefined);
  const avgCriScore = criScores.length > 0
    ? Math.round(criScores.reduce((a, b) => a + b, 0) / criScores.length * 10) / 10
    : null;
  const completed = resultRows.filter(r => r.completion_status === 'completed').length;
  const completionRate = resultRows.length > 0
    ? Math.round((completed / resultRows.length) * 100)
    : null;

  return {
    totalQuestions: rows.length,
    activeQuestions: activeCount,
    avgPoints: rows.length > 0 ? Math.round(totalPoints / rows.length) : 0,
    skillStats,
    levelStats,
    typeStats,
    monthStats,
    careers: (careersRes.data ?? []).map(c => ({
      name: c.name,
      level: c.experience_level,
      skillCount: Array.isArray(c.skills) ? c.skills.length : 0,
    })),
    scoringConfig: configRes.data?.[0] ?? null,
    totalSessions: sessRes.count ?? 0,
    totalResults:  resultsRes.count ?? 0,
    totalWarnings: warnRes.count ?? 0,
    avgCriScore,
    completionRate,
  };
}
