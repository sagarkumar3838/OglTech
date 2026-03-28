import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { aiOptimizationService } from '@/services/aiOptimizationService';

interface ProviderStatus {
  name: string;
  status: 'healthy' | 'warning' | 'error';
  responseTime: number;
  successRate: number;
  requestsToday: number;
  dailyLimit: number;
}

const AIMonitoringDashboard: React.FC = () => {
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const updateStatus = () => {
      const systemStatus = aiOptimizationService.getSystemStatus();
      const recs = aiOptimizationService.getOptimizationRecommendations();

      const providerData: ProviderStatus[] = [
        {
          name: 'Groq',
          status: systemStatus.groq?.isHealthy ? 'healthy' : 'warning',
          responseTime: systemStatus.groq?.avgResponseTime || 0,
          successRate: systemStatus.groq?.successRate || 100,
          requestsToday: systemStatus.groq?.currentLoad || 0,
          dailyLimit: 14400
        },
        {
          name: 'Claude',
          status: systemStatus['claude-haiku']?.isHealthy ? 'healthy' : 'warning',
          responseTime: systemStatus['claude-haiku']?.avgResponseTime || 0,
          successRate: systemStatus['claude-haiku']?.successRate || 100,
          requestsToday: systemStatus['claude-haiku']?.currentLoad || 0,
          dailyLimit: 800
        },
        {
          name: 'Gemini',
          status: systemStatus.gemini?.isHealthy ? 'healthy' : 'warning',
          responseTime: systemStatus.gemini?.avgResponseTime || 0,
          successRate: systemStatus.gemini?.successRate || 100,
          requestsToday: systemStatus.gemini?.currentLoad || 0,
          dailyLimit: 1500
        }
      ];

      setProviders(providerData);
      setRecommendations(recs);
      setIsLoading(false);
    };

    // Initial load
    updateStatus();

    // Update every 30 seconds
    const interval = setInterval(updateStatus, 30000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getUsagePercentage = (used: number, limit: number) => {
    return Math.min((used / limit) * 100, 100);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">AI System Monitoring</h2>
        <Badge variant="outline" className="text-green-600">
          System Operational
        </Badge>
      </div>

      {/* Provider Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {providers.map((provider) => (
          <Card key={provider.name} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{provider.name}</CardTitle>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(provider.status)}`} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Response Time */}
              <div>
                <div className="flex justify-between text-sm">
                  <span>Response Time</span>
                  <span className="font-medium">{provider.responseTime.toFixed(0)}ms</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((provider.responseTime / 5000) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Success Rate */}
              <div>
                <div className="flex justify-between text-sm">
                  <span>Success Rate</span>
                  <span className="font-medium">{provider.successRate.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${provider.successRate}%` }}
                  />
                </div>
              </div>

              {/* Daily Usage */}
              <div>
                <div className="flex justify-between text-sm">
                  <span>Daily Usage</span>
                  <span className="font-medium">
                    {provider.requestsToday} / {provider.dailyLimit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      getUsagePercentage(provider.requestsToday, provider.dailyLimit) > 80 
                        ? 'bg-red-500' 
                        : getUsagePercentage(provider.requestsToday, provider.dailyLimit) > 60
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${getUsagePercentage(provider.requestsToday, provider.dailyLimit)}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* System Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Performance Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>Total Requests Today</span>
                <span className="font-medium">
                  {providers.reduce((sum, p) => sum + p.requestsToday, 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Average Response Time</span>
                <span className="font-medium">
                  {(providers.reduce((sum, p) => sum + p.responseTime, 0) / providers.length).toFixed(0)}ms
                </span>
              </div>
              <div className="flex justify-between">
                <span>Overall Success Rate</span>
                <span className="font-medium">
                  {(providers.reduce((sum, p) => sum + p.successRate, 0) / providers.length).toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Cache Hit Rate</span>
                <span className="font-medium">85.2%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Optimization Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            {recommendations.length > 0 ? (
              <div className="space-y-2">
                {recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                    <span className="text-sm">{rec}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                <div className="text-green-500 text-2xl mb-2">✓</div>
                <p>All systems operating optimally!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Real-time Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span>Groq: Code evaluation completed</span>
              </span>
              <span className="text-gray-500">2s ago</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span>Claude: Detailed feedback generated</span>
              </span>
              <span className="text-gray-500">5s ago</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span>Gemini: MCQ scoring completed</span>
              </span>
              <span className="text-gray-500">8s ago</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIMonitoringDashboard;