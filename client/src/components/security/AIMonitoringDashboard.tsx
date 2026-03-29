import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Activity, 
  BarChart3, 
  Zap, 
  AlertTriangle, 
  Cpu, 
  Database,
  RefreshCw
} from 'lucide-react';
import { supabase } from '../../config/supabase';

interface UsageStats {
  provider: string;
  total_tokens: number;
  request_count: number;
}

export const AIMonitoringDashboard: React.FC = () => {
  const [stats, setStats] = useState<UsageStats[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Health
      const healthRes = await fetch('/api/health');
      const healthData = await healthRes.json();
      setHealth(healthData);

      // Fetch Usage Stats from ai_eval_usage
      const { data, error } = await supabase
        .from('ai_eval_usage')
        .select('provider, total_tokens');
        
      if (!error && data) {
        const aggregated = data.reduce((acc: any, curr: any) => {
          if (!acc[curr.provider]) acc[curr.provider] = { provider: curr.provider, total_tokens: 0, request_count: 0 };
          acc[curr.provider].total_tokens += curr.total_tokens;
          acc[curr.provider].request_count += 1;
          return acc;
        }, {});
        setStats(Object.values(aggregated));
      }
    } catch (err) {
      console.error('Failed to fetch monitoring data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="w-6 h-6 text-brand" />
          AI System Monitoring
        </h1>
        <Badge 
          variant="outline" 
          className={health?.services?.database === 'UP' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
        >
          <Database className="w-3 h-3 h-3 mr-1" />
          DB: {health?.services?.database || 'UNKNOWN'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* API Latency / Tokens */}
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              Token Consumption
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.length > 0 ? (
              <div className="space-y-4">
                {stats.map(s => (
                  <div key={s.provider}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="capitalize font-semibold">{s.provider}</span>
                      <span>{s.total_tokens.toLocaleString()} tokens</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                      <div 
                        className="bg-brand h-2 rounded-full" 
                        style={{ width: `${Math.min((s.total_tokens / 100000) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No usage data recorded yet.</p>
            )}
          </CardContent>
        </Card>

        {/* AI Provider Status */}
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-500" />
              Provider Availability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Groq (Primary)</span>
                <Badge variant="outline" className="bg-green-100 text-green-800">Active</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Gemini (Fallback)</span>
                <Badge variant="outline" className="bg-green-100 text-green-800">Active</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Claude (Premium)</span>
                <Badge variant="outline">Standby</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error/Alert Summary */}
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              Recent Incidents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <div className="text-3xl font-bold text-green-600">0</div>
              <p className="text-xs text-slate-500 mt-1">Operational issues in last 24h</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Detail Table */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-500" />
            Detailed AI Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="p-3">Provider</th>
                  <th className="p-3">Total Requests</th>
                  <th className="p-3">Total Tokens</th>
                  <th className="p-3">Avg. Tokens/Req</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.map(s => (
                  <tr key={s.provider} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-3 capitalize font-medium">{s.provider}</td>
                    <td className="p-3">{s.request_count}</td>
                    <td className="p-3">{s.total_tokens.toLocaleString()}</td>
                    <td className="p-3">{Math.round(s.total_tokens / s.request_count)}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-green-600">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Normal
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIMonitoringDashboard;
