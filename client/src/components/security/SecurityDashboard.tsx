import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Shield, 
  AlertTriangle, 
  Eye, 
  Clock, 
  User, 
  Activity,
  CheckCircle,
  XCircle,
  TrendingUp,
  Filter
} from 'lucide-react';
import { AIEvaluationAPI } from '../../api/aiEvaluationApi';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';

interface SecurityWarning {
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

interface SecurityAnalytics {
  totalWarnings: number;
  criticalWarnings: number;
  unresolvedWarnings: number;
  violationTypes: Record<string, number>;
}

export const SecurityDashboard: React.FC = () => {
  const { user } = useAuth();
  const [warnings, setWarnings] = useState<SecurityWarning[]>([]);
  const [analytics, setAnalytics] = useState<SecurityAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');

  useEffect(() => {
    if (user) {
      loadSecurityData();
    }
  }, [user]);

  const loadSecurityData = async () => {
    if (!user) return;

    setIsLoading(true);
    setError(null);

    try {
      const [warningsResponse, analyticsResponse] = await Promise.all([
        AIEvaluationAPI.getUserWarnings(user.id),
        AIEvaluationAPI.getSecurityAnalytics()
      ]);

      if (warningsResponse.success && warningsResponse.data) {
        setWarnings(warningsResponse.data);
      }

      if (analyticsResponse.success && analyticsResponse.data) {
        setAnalytics(analyticsResponse.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load security data');
    } finally {
      setIsLoading(false);
    }
  };

  const resolveWarning = async (warningId: string) => {
    try {
      const response = await AIEvaluationAPI.resolveWarning(warningId);
      if (response.success) {
        setWarnings(prev => 
          prev.map(warning => 
            warning.id === warningId 
              ? { ...warning, resolved: true }
              : warning
          )
        );
      }
    } catch (err) {
      console.error('Failed to resolve warning:', err);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getViolationTypeIcon = (type: string) => {
    switch (type) {
      case 'tab_switching': return <Eye className="w-4 h-4" />;
      case 'copy_paste': return <Activity className="w-4 h-4" />;
      case 'suspicious_timing': return <Clock className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const formatViolationType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const filteredWarnings = warnings.filter(warning => {
    const severityMatch = selectedSeverity === 'all' || warning.severity === selectedSeverity;
    const typeMatch = selectedType === 'all' || warning.violation_type === selectedType;
    return severityMatch && typeMatch;
  });

  const uniqueViolationTypes = Array.from(new Set(warnings.map(w => w.violation_type)));

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-brand border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading security data...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security Dashboard
          </CardTitle>
          <p className="text-slate-600 dark:text-slate-400">
            Monitor security violations and access control for your assessments
          </p>
        </CardHeader>
      </Card>

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.totalWarnings}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total Warnings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.criticalWarnings}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Critical Issues</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{analytics.unresolvedWarnings}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Unresolved</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {Math.round(((analytics.totalWarnings - analytics.unresolvedWarnings) / Math.max(analytics.totalWarnings, 1)) * 100)}%
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Resolution Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="warnings" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="warnings">Security Warnings</TabsTrigger>
          <TabsTrigger value="violations">Violation Types</TabsTrigger>
          <TabsTrigger value="access">Access Control</TabsTrigger>
        </TabsList>

        <TabsContent value="warnings" className="space-y-4">
          {/* Filters */}
          <Card className="glass-card">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  <span className="text-sm font-medium">Filters:</span>
                </div>
                
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="px-3 py-1 border rounded text-sm bg-white dark:bg-slate-800"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-1 border rounded text-sm bg-white dark:bg-slate-800"
                >
                  <option value="all">All Types</option>
                  {uniqueViolationTypes.map(type => (
                    <option key={type} value={type}>
                      {formatViolationType(type)}
                    </option>
                  ))}
                </select>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadSecurityData}
                >
                  Refresh
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Warnings List */}
          <div className="space-y-3">
            {filteredWarnings.length === 0 ? (
              <Card className="glass-card">
                <CardContent className="p-8 text-center">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">
                    No security warnings found with the current filters.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredWarnings.map((warning) => (
                <Card key={warning.id} className="glass-card">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {getViolationTypeIcon(warning.violation_type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-medium">
                              {formatViolationType(warning.violation_type)}
                            </h3>
                            <Badge className={getSeverityColor(warning.severity)}>
                              {warning.severity}
                            </Badge>
                            {warning.resolved && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                Resolved
                              </Badge>
                            )}
                          </div>
                          
                          {warning.description && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                              {warning.description}
                            </p>
                          )}
                          
                          <div className="text-xs text-slate-500">
                            <span>Detected: {new Date(warning.created_at).toLocaleString()}</span>
                            {warning.session_id && (
                              <span className="ml-4">Session: {warning.session_id.slice(0, 8)}...</span>
                            )}
                          </div>

                          {/* Evidence Details */}
                          {warning.evidence && Object.keys(warning.evidence).length > 0 && (
                            <details className="mt-2">
                              <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300">
                                View Evidence
                              </summary>
                              <div className="mt-2 p-2 bg-slate-50 dark:bg-slate-800 rounded text-xs font-mono">
                                <pre>{JSON.stringify(warning.evidence, null, 2)}</pre>
                              </div>
                            </details>
                          )}
                        </div>
                      </div>
                      
                      {!warning.resolved && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => resolveWarning(warning.id)}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="violations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics && Object.entries(analytics.violationTypes).map(([type, count]) => (
              <Card key={type} className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                      {getViolationTypeIcon(type)}
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{count}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {formatViolationType(type)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="access" className="space-y-4">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Access Control Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5" />
                    <div>
                      <p className="font-medium">Current Access Level</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Your current permissions and features
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">Basic</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Enabled Features</h4>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        MCQ Assessments
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        Basic Analytics
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <XCircle className="w-4 h-4 text-red-500" />
                        Coding Assessments
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <XCircle className="w-4 h-4 text-red-500" />
                        Scenario Assessments
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Security Status</h4>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        Account Verified
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        Security Monitoring Active
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        Data Encryption Enabled
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SecurityDashboard;