// Advanced AI Optimization Service
// Handles intelligent provider selection, caching, and performance monitoring

interface AIPerformanceMetrics {
  provider: string;
  responseTime: number;
  success: boolean;
  timestamp: number;
  questionType: string;
}

interface ProviderStats {
  totalRequests: number;
  successRate: number;
  avgResponseTime: number;
  currentLoad: number;
  isHealthy: boolean;
}

class AIOptimizationService {
  private metrics: AIPerformanceMetrics[] = [];
  private cache = new Map<string, any>();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  // Smart provider selection based on question type and performance
  selectOptimalProvider(questionType: string): string {
    const providerPreferences = {
      'mcq': ['groq', 'gemini', 'claude-haiku'],
      'coding': ['claude-haiku', 'groq', 'gemini'],
      'explanation': ['claude-haiku', 'gemini', 'groq'],
      'analysis': ['claude-haiku', 'gemini', 'groq'],
      'default': ['groq', 'claude-haiku', 'gemini']
    };

    const preferences = providerPreferences[questionType] || providerPreferences.default;
    
    // Check provider health and availability
    for (const provider of preferences) {
      if (this.isProviderHealthy(provider) && this.isProviderAvailable(provider)) {
        return provider;
      }
    }

    // Fallback to any available provider
    return preferences[0];
  }

  // Check if response is cached
  getCachedResponse(questionHash: string): any | null {
    const cached = this.cache.get(questionHash);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.response;
    }
    return null;
  }

  // Cache AI response
  cacheResponse(questionHash: string, response: any): void {
    this.cache.set(questionHash, {
      response,
      timestamp: Date.now()
    });
  }

  // Generate question hash for caching
  generateQuestionHash(question: string, code: string): string {
    return btoa(question + code).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
  }

  // Record AI performance metrics
  recordMetrics(provider: string, responseTime: number, success: boolean, questionType: string): void {
    this.metrics.push({
      provider,
      responseTime,
      success,
      timestamp: Date.now(),
      questionType
    });

    // Keep only last 1000 metrics
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }
  }

  // Get provider statistics
  getProviderStats(provider: string): ProviderStats {
    const providerMetrics = this.metrics.filter(m => m.provider === provider);
    const recentMetrics = providerMetrics.filter(m => Date.now() - m.timestamp < 3600000); // Last hour

    if (providerMetrics.length === 0) {
      return {
        totalRequests: 0,
        successRate: 100,
        avgResponseTime: 0,
        currentLoad: 0,
        isHealthy: true
      };
    }

    const successfulRequests = providerMetrics.filter(m => m.success).length;
    const totalResponseTime = providerMetrics.reduce((sum, m) => sum + m.responseTime, 0);

    return {
      totalRequests: providerMetrics.length,
      successRate: (successfulRequests / providerMetrics.length) * 100,
      avgResponseTime: totalResponseTime / providerMetrics.length,
      currentLoad: recentMetrics.length,
      isHealthy: this.isProviderHealthy(provider)
    };
  }

  // Check provider health based on recent performance
  private isProviderHealthy(provider: string): boolean {
    const recentMetrics = this.metrics
      .filter(m => m.provider === provider)
      .filter(m => Date.now() - m.timestamp < 600000) // Last 10 minutes
      .slice(-10); // Last 10 requests

    if (recentMetrics.length === 0) return true;

    const successRate = recentMetrics.filter(m => m.success).length / recentMetrics.length;
    const avgResponseTime = recentMetrics.reduce((sum, m) => sum + m.responseTime, 0) / recentMetrics.length;

    // Provider is healthy if success rate > 80% and avg response time < 10s
    return successRate > 0.8 && avgResponseTime < 10000;
  }

  // Check if provider is available (not rate limited)
  private isProviderAvailable(provider: string): boolean {
    const rateLimits = {
      'groq': { limit: 14400, window: 86400000 }, // 24 hours
      'claude-haiku': { limit: 800, window: 86400000 }, // 24 hours (estimated)
      'gemini': { limit: 1500, window: 86400000 } // 24 hours
    };

    const limit = rateLimits[provider];
    if (!limit) return true;

    const windowStart = Date.now() - limit.window;
    const recentRequests = this.metrics.filter(m => 
      m.provider === provider && m.timestamp > windowStart
    ).length;

    return recentRequests < limit.limit * 0.9; // Use 90% of limit as threshold
  }

  // Get comprehensive AI system status
  getSystemStatus(): { [key: string]: ProviderStats } {
    const providers = ['groq', 'claude-haiku', 'gemini'];
    const status: { [key: string]: ProviderStats } = {};

    providers.forEach(provider => {
      status[provider] = this.getProviderStats(provider);
    });

    return status;
  }

  // Optimize AI usage based on current load
  getOptimizationRecommendations(): string[] {
    const recommendations: string[] = [];
    const status = this.getSystemStatus();

    // Check for overloaded providers
    Object.entries(status).forEach(([provider, stats]) => {
      if (stats.currentLoad > 50) {
        recommendations.push(`Consider reducing load on ${provider} (current: ${stats.currentLoad} requests/hour)`);
      }
      
      if (stats.successRate < 90) {
        recommendations.push(`${provider} has low success rate: ${stats.successRate.toFixed(1)}%`);
      }
      
      if (stats.avgResponseTime > 5000) {
        recommendations.push(`${provider} has high response time: ${stats.avgResponseTime.toFixed(0)}ms`);
      }
    });

    // Cache hit rate recommendation
    const cacheSize = this.cache.size;
    if (cacheSize < 100) {
      recommendations.push('Consider implementing more aggressive caching to reduce API calls');
    }

    return recommendations;
  }

  // Clear old cache entries
  cleanupCache(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.CACHE_DURATION) {
        this.cache.delete(key);
      }
    }
  }

  // Export metrics for analysis
  exportMetrics(): AIPerformanceMetrics[] {
    return [...this.metrics];
  }
}

// Global instance
export const aiOptimizationService = new AIOptimizationService();

// Auto-cleanup cache every hour
setInterval(() => {
  aiOptimizationService.cleanupCache();
}, 3600000);

export default AIOptimizationService;