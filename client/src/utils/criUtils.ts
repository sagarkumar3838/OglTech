/**
 * CRI (Cognitive Reasoning Index) Utility Functions
 */

export interface CRIScore {
  rawScore: number;
  percentage: number;
  grade: string;
  description: string;
}

/**
 * Convert CRI raw score to percentage
 */
export function criToPercentage(criScore: number): number {
  const clampedScore = Math.max(0, Math.min(100, criScore));
  return Math.round(clampedScore * 100) / 100;
}

/**
 * Get CRI grade based on percentage
 */
export function getCRIGrade(percentage: number): string {
  if (percentage >= 90) return 'A+';
  if (percentage >= 85) return 'A';
  if (percentage >= 80) return 'A-';
  if (percentage >= 75) return 'B+';
  if (percentage >= 70) return 'B';
  if (percentage >= 65) return 'B-';
  if (percentage >= 60) return 'C+';
  if (percentage >= 55) return 'C';
  if (percentage >= 50) return 'C-';
  return 'F';
}

/**
 * Count users with CRI score above threshold
 */
export function countHighPerformers(criScores: number[], threshold: number = 90): number {
  return criScores.filter(score => criToPercentage(score) >= threshold).length;
}

/**
 * Calculate average CRI percentage from array of scores
 */
export function calculateAverageCRI(criScores: number[]): number {
  if (criScores.length === 0) return 0;
  
  const totalPercentage = criScores.reduce((sum, score) => sum + criToPercentage(score), 0);
  return Math.round((totalPercentage / criScores.length) * 100) / 100;
}

/**
 * Format CRI percentage for display
 */
export function formatCRIPercentage(percentage: number): string {
  return `${percentage.toFixed(1)}%`;
}