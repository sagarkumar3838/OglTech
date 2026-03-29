/**
 * Security Monitoring Service
 * Handles violation detection, logging, and access control validation
 */

import { supabase } from '../config/supabase';

// Types for security monitoring
export interface SecurityWarning {
  id: string;
  user_id: string;
  session_id?: string;
  violation_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  evidence: Record<string, any>;
  description?: string;
  resolved: boolean;
  created_at: string;
}

export interface AccessControl {
  id: string;
  user_id: string;
  has_premium_access: boolean;
  access_level: 'basic' | 'premium' | 'enterprise';
  expires_at?: string;
  features_enabled: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ViolationDetectionResult {
  hasViolation: boolean;
  violationType?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  evidence?: Record<string, any>;
  description?: string;
}

export class SecurityMonitoringService {

  // ============================================================================
  // VIOLATION DETECTION AND LOGGING
  // ============================================================================

  /**
   * Log a security violation
   */
  static async logViolation(
    userId: string,
    violationType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    evidence: Record<string, any>,
    description?: string,
    sessionId?: string
  ): Promise<SecurityWarning> {
    const { data, error } = await supabase
      .from('ai_eval_warnings')
      .insert({
        user_id: userId,
        session_id: sessionId,
        violation_type: violationType,
        severity,
        evidence,
        description,
        resolved: false
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to log security violation: ${error.message}`);
    }

    return data;
  }

  /**
   * Detect tab switching violations
   */
  static detectTabSwitching(
    focusEvents: Array<{ timestamp: number; type: 'focus' | 'blur' }>
  ): ViolationDetectionResult {
    const blurEvents = focusEvents.filter(e => e.type === 'blur');
    
    if (blurEvents.length === 0) {
      return { hasViolation: false };
    }

    // Calculate total time away from tab
    let totalTimeAway = 0;
    let currentBlurStart: number | null = null;

    focusEvents.forEach(event => {
      if (event.type === 'blur') {
        currentBlurStart = event.timestamp;
      } else if (event.type === 'focus' && currentBlurStart) {
        totalTimeAway += event.timestamp - currentBlurStart;
        currentBlurStart = null;
      }
    });

    const timeAwaySeconds = totalTimeAway / 1000;
    const switchCount = blurEvents.length;

    // Determine severity based on behavior
    let severity: 'low' | 'medium' | 'high' | 'critical';
    if (switchCount >= 10 || timeAwaySeconds > 300) {
      severity = 'critical';
    } else if (switchCount >= 5 || timeAwaySeconds > 120) {
      severity = 'high';
    } else if (switchCount >= 3 || timeAwaySeconds > 60) {
      severity = 'medium';
    } else {
      severity = 'low';
    }

    return {
      hasViolation: true,
      violationType: 'tab_switching',
      severity,
      evidence: {
        switch_count: switchCount,
        total_time_away_seconds: timeAwaySeconds,
        focus_events: focusEvents
      },
      description: `User switched tabs ${switchCount} times, away for ${timeAwaySeconds.toFixed(1)} seconds total`
    };
  }

  /**
   * Detect copy-paste violations
   */
  static detectCopyPaste(
    clipboardEvents: Array<{ timestamp: number; type: 'copy' | 'paste'; content?: string }>
  ): ViolationDetectionResult {
    const pasteEvents = clipboardEvents.filter(e => e.type === 'paste');
    
    if (pasteEvents.length === 0) {
      return { hasViolation: false };
    }

    const pasteCount = pasteEvents.length;
    let severity: 'low' | 'medium' | 'high' | 'critical';

    if (pasteCount >= 10) {
      severity = 'critical';
    } else if (pasteCount >= 5) {
      severity = 'high';
    } else if (pasteCount >= 3) {
      severity = 'medium';
    } else {
      severity = 'low';
    }

    return {
      hasViolation: true,
      violationType: 'copy_paste',
      severity,
      evidence: {
        paste_count: pasteCount,
        clipboard_events: clipboardEvents
      },
      description: `User pasted content ${pasteCount} times during assessment`
    };
  }

  /**
   * Detect suspicious timing patterns
   */
  static detectSuspiciousTiming(
    responses: Array<{ questionId: string; responseTime: number; isCorrect: boolean }>
  ): ViolationDetectionResult {
    if (responses.length < 3) {
      return { hasViolation: false };
    }

    const avgResponseTime = responses.reduce((sum, r) => sum + r.responseTime, 0) / responses.length;
    const correctResponses = responses.filter(r => r.isCorrect);
    const correctPercentage = (correctResponses.length / responses.length) * 100;

    // Detect suspiciously fast responses with high accuracy
    const fastCorrectResponses = correctResponses.filter(r => r.responseTime < 5000); // Less than 5 seconds
    const fastCorrectPercentage = (fastCorrectResponses.length / responses.length) * 100;

    // Detect uniform timing patterns (possible automation)
    const timingVariance = this.calculateVariance(responses.map(r => r.responseTime));
    const isUniformTiming = timingVariance < 1000; // Very low variance

    let hasViolation = false;
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let description = '';

    if (fastCorrectPercentage > 50 && avgResponseTime < 8000) {
      hasViolation = true;
      severity = 'critical';
      description = `Suspiciously fast responses: ${fastCorrectPercentage.toFixed(1)}% correct answers in under 5 seconds`;
    } else if (isUniformTiming && responses.length > 5) {
      hasViolation = true;
      severity = 'high';
      description = `Uniform timing pattern detected, possible automation (variance: ${timingVariance.toFixed(2)})`;
    } else if (correctPercentage > 90 && avgResponseTime < 10000) {
      hasViolation = true;
      severity = 'medium';
      description = `High accuracy with fast responses: ${correctPercentage.toFixed(1)}% correct, avg ${(avgResponseTime/1000).toFixed(1)}s per question`;
    }

    if (!hasViolation) {
      return { hasViolation: false };
    }

    return {
      hasViolation: true,
      violationType: 'suspicious_timing',
      severity,
      evidence: {
        avg_response_time: avgResponseTime,
        correct_percentage: correctPercentage,
        fast_correct_percentage: fastCorrectPercentage,
        timing_variance: timingVariance,
        response_data: responses
      },
      description
    };
  }

  /**
   * Calculate variance for timing analysis
   */
  private static calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
    const squaredDiffs = numbers.map(num => Math.pow(num - mean, 2));
    return squaredDiffs.reduce((sum, diff) => sum + diff, 0) / numbers.length;
  }

  // ============================================================================
  // ACCESS CONTROL VALIDATION
  // ============================================================================

  /**
   * Check user access permissions
   */
  static async checkUserAccess(userId: string): Promise<AccessControl | null> {
    const { data, error } = await supabase
      .from('ai_eval_access')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No access record found, create basic access
        return await this.createBasicAccess(userId);
      }
      throw new Error(`Failed to check user access: ${error.message}`);
    }

    // Check if premium access has expired
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      await this.updateAccessLevel(userId, 'basic', false);
      return { ...data, access_level: 'basic', has_premium_access: false };
    }

    return data;
  }

  /**
   * Create basic access for new user
   */
  static async createBasicAccess(userId: string): Promise<AccessControl> {
    const { data, error } = await supabase
      .from('ai_eval_access')
      .insert({
        user_id: userId,
        has_premium_access: false,
        access_level: 'basic',
        features_enabled: {
          mcq_assessments: true,
          basic_analytics: true,
          coding_assessments: false,
          scenario_assessments: false,
          advanced_analytics: false,
          export_results: false
        }
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create basic access: ${error.message}`);
    }

    return data;
  }

  /**
   * Update user access level
   */
  static async updateAccessLevel(
    userId: string,
    accessLevel: 'basic' | 'premium' | 'enterprise',
    hasPremiumAccess: boolean,
    expiresAt?: string
  ): Promise<AccessControl> {
    const featuresEnabled = this.getFeaturesForAccessLevel(accessLevel);

    const updateData: any = {
      access_level: accessLevel,
      has_premium_access: hasPremiumAccess,
      features_enabled: featuresEnabled
    };

    if (expiresAt) {
      updateData.expires_at = expiresAt;
    }

    const { data, error } = await supabase
      .from('ai_eval_access')
      .update(updateData)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update access level: ${error.message}`);
    }

    return data;
  }

  /**
   * Get features enabled for access level
   */
  private static getFeaturesForAccessLevel(accessLevel: 'basic' | 'premium' | 'enterprise'): Record<string, boolean> {
    const features = {
      basic: {
        mcq_assessments: true,
        basic_analytics: true,
        coding_assessments: false,
        scenario_assessments: false,
        advanced_analytics: false,
        export_results: false,
        api_access: false,
        bulk_operations: false
      },
      premium: {
        mcq_assessments: true,
        basic_analytics: true,
        coding_assessments: true,
        scenario_assessments: true,
        advanced_analytics: true,
        export_results: true,
        api_access: false,
        bulk_operations: false
      },
      enterprise: {
        mcq_assessments: true,
        basic_analytics: true,
        coding_assessments: true,
        scenario_assessments: true,
        advanced_analytics: true,
        export_results: true,
        api_access: true,
        bulk_operations: true
      }
    };

    return features[accessLevel];
  }

  /**
   * Validate feature access
   */
  static async validateFeatureAccess(userId: string, feature: string): Promise<boolean> {
    const access = await this.checkUserAccess(userId);
    if (!access) return false;

    return access.features_enabled[feature] === true;
  }

  // ============================================================================
  // AUDIT TRAIL MANAGEMENT
  // ============================================================================

  /**
   * Get user's security warnings
   */
  static async getUserWarnings(userId: string): Promise<SecurityWarning[]> {
    const { data, error } = await supabase
      .from('ai_eval_warnings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to get user warnings: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Resolve security warning
   */
  static async resolveWarning(warningId: string): Promise<SecurityWarning> {
    const { data, error } = await supabase
      .from('ai_eval_warnings')
      .update({ resolved: true })
      .eq('id', warningId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to resolve warning: ${error.message}`);
    }

    return data;
  }

  /**
   * Get security analytics
   */
  static async getSecurityAnalytics(): Promise<any> {
    const { data: totalWarnings } = await supabase
      .from('ai_eval_warnings')
      .select('id', { count: 'exact' });

    const { data: criticalWarnings } = await supabase
      .from('ai_eval_warnings')
      .select('id', { count: 'exact' })
      .eq('severity', 'critical');

    const { data: unresolvedWarnings } = await supabase
      .from('ai_eval_warnings')
      .select('id', { count: 'exact' })
      .eq('resolved', false);

    const { data: violationTypes } = await supabase
      .from('ai_eval_warnings')
      .select('violation_type')
      .not('violation_type', 'is', null);

    // Count violation types
    const violationCounts: Record<string, number> = {};
    violationTypes?.forEach(warning => {
      violationCounts[warning.violation_type] = (violationCounts[warning.violation_type] || 0) + 1;
    });

    return {
      totalWarnings: totalWarnings?.length || 0,
      criticalWarnings: criticalWarnings?.length || 0,
      unresolvedWarnings: unresolvedWarnings?.length || 0,
      violationTypes: violationCounts
    };
  }
}