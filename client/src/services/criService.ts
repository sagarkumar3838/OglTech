// ============================================================================
// CAREER READINESS INDEX (CRI) SERVICE
// ============================================================================
// This service handles all CRI-related API calls and business logic
// 
// MODIFICATION GUIDE:
// - To change API endpoints: Update the supabase calls
// - To modify calculation logic: Edit the database function instead
// - To add new CRI features: Add methods to this class
// - To change data structures: Update the interfaces below
// ============================================================================

import { supabase } from '../config/supabase';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================
// These interfaces define the data structures used throughout the CRI system
// MODIFICATION: Update these interfaces when changing database schema

/**
 * Individual dimension performance data
 * CUSTOMIZATION: Add fields here if you track additional dimension metrics
 */
export interface CRIDimension {
  dimension_name: string;           // Name of the skill dimension
  raw_score: number;               // Unweighted score (0-100)
  weighted_score: number;          // Score after applying dimension weight
  weight: number;                  // Dimension weight (0.0-1.0)
  questions_attempted: number;     // Number of questions attempted in this dimension
  correct_answers: number;         // Number of correct answers in this dimension
}

/**
 * Complete CRI calculation result
 * CUSTOMIZATION: Add fields here for additional CRI metadata
 */
export interface CRICalculation {
  id: string;                      // Unique calculation ID
  user_id: string;                 // User who owns this calculation
  career_id?: string;              // Optional: Career-specific CRI
  
  // FORMULA RESULTS (from three-formula pipeline)
  raw_cri: number;                 // Formula 1: Raw weighted score
  balanced_cri: number;            // Formula 2: Balance-adjusted score  
  final_cri: number;               // Formula 3: Final confidence-adjusted score
  
  // CONFIDENCE METRICS
  confidence_percentage: number;    // Confidence based on question volume
  assessment_integrity: number;     // Integrity based on answer patterns
  
  // DETAILED DATA
  dimension_scores: Record<string, CRIDimension>; // Individual dimension breakdown
  calculation_metadata?: any;      // Additional calculation context
  
  // TIMESTAMPS
  created_at: string;              // When calculation was first created
  updated_at: string;              // When calculation was last updated
}

/**
 * CRI dimension configuration
 * CUSTOMIZATION: Modify this if you change the cri_config table structure
 */
export interface CRIConfig {
  id: string;                      // Unique config ID
  dimension_name: string;          // Name of the dimension
  weight: number;                  // Weight in CRI calculation (0.0-1.0)
  description: string;             // Human-readable description
}

// ============================================================================
// CRI SERVICE CLASS
// ============================================================================
// This class provides all CRI-related functionality for the frontend
// MODIFICATION: Add new methods here for additional CRI features

export class CRIService {
  
  // ==========================================================================
  // CORE CRI CALCULATION METHODS
  // ==========================================================================
  
  /**
   * Calculate CRI for the current authenticated user
   * This calls the database function that implements the three-formula pipeline
   * 
   * @param careerId - Optional career ID for career-specific CRI calculation
   * @returns Promise<CRICalculation | null> - The calculated CRI or null if no data
   * 
   * CUSTOMIZATION:
   * - To add parameters: Modify the function signature and RPC call
   * - To change calculation logic: Edit the database function instead
   * - To add validation: Add checks before the RPC call
   */
  static async calculateUserCRI(careerId?: string): Promise<CRICalculation | null> {
    try {
      // Get authenticated user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Call the database function to calculate CRI
      // MODIFICATION: Add additional parameters here if needed
      const { data, error } = await supabase.rpc('calculate_user_cri', {
        p_user_id: user.id,
        p_career_id: careerId || null
      });

      if (error) throw error;

      if (data && data.length > 0) {
        const result = data[0];
        
        // Store the calculation in the database for caching
        // MODIFICATION: Add additional metadata fields here
        const { data: savedCalculation, error: saveError } = await supabase
          .from('cri_calculations')
          .upsert({
            user_id: user.id,
            career_id: careerId,
            raw_cri: result.raw_cri,
            balanced_cri: result.balanced_cri,
            final_cri: result.final_cri,
            confidence_percentage: result.confidence_percentage,
            assessment_integrity: result.assessment_integrity,
            dimension_scores: result.dimension_breakdown,
            calculation_metadata: {
              calculated_at: new Date().toISOString(),
              formula_version: '1.0',                    // Track formula version for migrations
              career_specific: !!careerId,               // Flag for career-specific calculations
              // MODIFICATION: Add additional metadata here
            }
          })
          .select()
          .single();

        if (saveError) throw saveError;
        return savedCalculation;
      }

      return null;
    } catch (error) {
      console.error('Error calculating CRI:', error);
      throw error;
    }
  }

  /**
   * Get user's latest CRI calculation from cache
   * This retrieves stored calculations without recalculating
   * 
   * @param careerId - Optional career ID to filter results
   * @returns Promise<CRICalculation | null> - Latest CRI calculation or null
   * 
   * CUSTOMIZATION:
   * - To change sorting: Modify the order() clause
   * - To add filters: Add additional where() clauses
   */
  static async getUserCRI(careerId?: string): Promise<CRICalculation | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const query = supabase
        .from('cri_calculations')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })  // Get most recent first
        .limit(1);

      // Add career filter if specified
      // MODIFICATION: Add additional filters here
      if (careerId) {
        query.eq('career_id', careerId);
      }

      const { data, error } = await query.single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows found
      return data || null;
    } catch (error) {
      console.error('Error fetching user CRI:', error);
      throw error;
    }
  }

  /**
   * Get CRI configuration (dimensions and weights)
   * This retrieves the current dimension setup from the database
   * 
   * @returns Promise<CRIConfig[]> - Array of dimension configurations
   * 
   * CUSTOMIZATION:
   * - To change sorting: Modify the order() clause
   * - To filter dimensions: Add where() clauses
   */
  static async getCRIConfig(): Promise<CRIConfig[]> {
    try {
      const { data, error } = await supabase
        .from('cri_config')
        .select('*')
        .order('weight', { ascending: false }); // Highest weight first

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching CRI config:', error);
      throw error;
    }
  }

  /**
   * Get CRI calculation history for the user
   * This retrieves past CRI calculations for trend analysis
   * 
   * @param limit - Maximum number of records to return
   * @returns Promise<CRICalculation[]> - Array of historical CRI calculations
   * 
   * CUSTOMIZATION:
   * - To change default limit: Modify the default parameter value
   * - To add date filtering: Add date range parameters and where clauses
   */
  static async getCRIHistory(limit: number = 10): Promise<CRICalculation[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('cri_calculations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }) // Most recent first
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching CRI history:', error);
      throw error;
    }
  }

  // ==========================================================================
  // CRI ANALYSIS AND INSIGHTS METHODS
  // ==========================================================================

  /**
   * Get CRI insights and recommendations based on score
   * This provides user-friendly interpretation of CRI scores
   * 
   * @param cri - The CRI calculation to analyze
   * @returns Object with level, color, message, and recommendations
   * 
   * CUSTOMIZATION:
   * - To change score thresholds: Modify the if/else conditions
   * - To add new levels: Add additional conditions
   * - To customize messages: Edit the return objects
   * - To add more recommendations: Expand the recommendations arrays
   */
  static getCRIInsights(cri: CRICalculation): {
    level: string;
    color: string;
    message: string;
    recommendations: string[];
  } {
    const score = cri.final_cri;
    
    // EXPERT LEVEL (90-100)
    // MODIFICATION: Change threshold from 90 to adjust expert level
    if (score >= 90) {
      return {
        level: 'Expert',
        color: 'text-green-600',
        message: 'Exceptional career readiness! You\'re ready for senior roles.',
        recommendations: [
          'Consider leadership or mentoring opportunities',
          'Explore advanced specializations',
          'Share knowledge through teaching or writing',
          // MODIFICATION: Add more expert-level recommendations here
        ]
      };
    } 
    // ADVANCED LEVEL (75-89)
    // MODIFICATION: Change threshold from 75 to adjust advanced level
    else if (score >= 75) {
      return {
        level: 'Advanced',
        color: 'text-blue-600',
        message: 'Strong career readiness. You\'re well-prepared for most roles.',
        recommendations: [
          'Focus on specialized skills for your target role',
          'Build leadership and communication skills',
          'Consider contributing to open source projects',
          // MODIFICATION: Add more advanced-level recommendations here
        ]
      };
    } 
    // INTERMEDIATE LEVEL (60-74)
    // MODIFICATION: Change threshold from 60 to adjust intermediate level
    else if (score >= 60) {
      return {
        level: 'Intermediate',
        color: 'text-yellow-600',
        message: 'Good foundation with room for improvement.',
        recommendations: [
          'Practice more complex problem-solving scenarios',
          'Improve weaker skill areas',
          'Build a portfolio of practical projects',
          // MODIFICATION: Add more intermediate-level recommendations here
        ]
      };
    } 
    // DEVELOPING LEVEL (40-59)
    // MODIFICATION: Change threshold from 40 to adjust developing level
    else if (score >= 40) {
      return {
        level: 'Developing',
        color: 'text-orange-600',
        message: 'Building skills but need more practice.',
        recommendations: [
          'Focus on fundamental concepts',
          'Complete more practice questions',
          'Seek mentorship or structured learning',
          // MODIFICATION: Add more developing-level recommendations here
        ]
      };
    } 
    // BEGINNER LEVEL (0-39)
    else {
      return {
        level: 'Beginner',
        color: 'text-red-600',
        message: 'Early stage - focus on building core skills.',
        recommendations: [
          'Start with beginner-level courses',
          'Practice basic concepts regularly',
          'Join study groups or communities',
          // MODIFICATION: Add more beginner-level recommendations here
        ]
      };
    }
  }

  /**
   * Format CRI score for display
   * This provides consistent score formatting across the application
   * 
   * @param score - The CRI score to format
   * @returns Formatted score string
   * 
   * CUSTOMIZATION:
   * - To change format: Modify the return statement
   * - To add decimal places: Change Math.round to toFixed()
   */
  static formatCRIScore(score: number): string {
    // MODIFICATION: Change this format as needed (e.g., return score.toFixed(1) for decimals)
    return `${Math.round(score)}/100`;
  }

  /**
   * Analyze dimension performance to identify strengths and weaknesses
   * This helps users understand their skill balance
   * 
   * @param dimensionScores - Object containing all dimension scores
   * @returns Analysis object with strongest/weakest dimensions and balance info
   * 
   * CUSTOMIZATION:
   * - To change number of top/bottom dimensions: Modify slice() parameters
   * - To adjust balance threshold: Change the 0.4 multiplier
   * - To add more analysis: Expand the return object
   */
  static analyzeDimensionPerformance(dimensionScores: Record<string, CRIDimension>): {
    strongest: string[];
    weakest: string[];
    balanced: boolean;
  } {
    const dimensions = Object.entries(dimensionScores);
    const sortedByScore = dimensions.sort((a, b) => b[1].raw_score - a[1].raw_score);
    
    // Get top and bottom performing dimensions
    // MODIFICATION: Change slice parameters to get more/fewer dimensions
    const strongest = sortedByScore.slice(0, 2).map(([name]) => name);
    const weakest = sortedByScore.slice(-2).map(([name]) => name);
    
    // Check if performance is balanced
    // MODIFICATION: Adjust the 0.4 threshold for balance detection
    const highestScore = sortedByScore[0][1].raw_score;
    const lowestScore = sortedByScore[sortedByScore.length - 1][1].raw_score;
    const balanced = lowestScore >= (highestScore * 0.4); // Lowest must be at least 40% of highest
    
    return { strongest, weakest, balanced };
  }

  // ==========================================================================
  // UTILITY AND HELPER METHODS
  // ==========================================================================

  /**
   * Validate CRI calculation data
   * This ensures CRI data meets expected criteria
   * 
   * @param cri - CRI calculation to validate
   * @returns Boolean indicating if data is valid
   * 
   * CUSTOMIZATION: Add additional validation rules as needed
   */
  static validateCRIData(cri: CRICalculation): boolean {
    // Basic validation checks
    // MODIFICATION: Add more validation rules here
    return (
      cri.final_cri >= 0 && cri.final_cri <= 100 &&
      cri.confidence_percentage >= 0 && cri.confidence_percentage <= 100 &&
      cri.assessment_integrity >= 0 && cri.assessment_integrity <= 100 &&
      Object.keys(cri.dimension_scores).length > 0
    );
  }

  /**
   * Calculate CRI trend from historical data
   * This shows if CRI is improving, declining, or stable
   * 
   * @param history - Array of historical CRI calculations
   * @returns Trend analysis object
   * 
   * CUSTOMIZATION: Modify trend calculation logic as needed
   */
  static calculateCRITrend(history: CRICalculation[]): {
    trend: 'improving' | 'declining' | 'stable';
    change: number;
    period: string;
  } {
    if (history.length < 2) {
      return { trend: 'stable', change: 0, period: 'insufficient data' };
    }

    const latest = history[0].final_cri;
    const previous = history[1].final_cri;
    const change = latest - previous;

    // MODIFICATION: Adjust threshold for trend detection
    const threshold = 2; // Minimum change to be considered a trend

    let trend: 'improving' | 'declining' | 'stable';
    if (change > threshold) {
      trend = 'improving';
    } else if (change < -threshold) {
      trend = 'declining';
    } else {
      trend = 'stable';
    }

    return {
      trend,
      change: Math.abs(change),
      period: `since ${new Date(history[1].created_at).toLocaleDateString()}`
    };
  }
}