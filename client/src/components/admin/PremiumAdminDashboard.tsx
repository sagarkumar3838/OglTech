import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line
} from 'recharts';
import { 
  Users, 
  TrendingUp, 
  Activity, 
  AlertTriangle,
  Brain,
  Target,
  Zap,
  Eye,
  Settings,
  Moon,
  Sun,
  ChevronUp,
  ChevronDown,
  Wifi,
  WifiOff
} from 'lucide-react';

// Mock data for demonstration
const mockKPIData = {
  criScore: 72.5,
  criTrend: 3.2,
  balanceFactor: 0.85,
  balanceTrend: -1.1,
  maturityFactor: 0.78,
  maturityTrend: 2.8,
  assessmentIntegrity: 88,
  confidence: 76
};

const mockTeamReadiness = [
  { role: 'Frontend Developer', score: 78, count: 12 },
  { role: 'Backend Developer', score: 82, count: 8 },
  { role: 'Full Stack Developer', score: 75, count: 15 },
  { role: 'DevOps Engineer', score: 71, count: 6 },
  { role: 'Data Scientist', score: 69, count: 4 }
];

const mockUserData = [
  {
    id: 1,
    name: 'Sarah Chen',
    criScore: 85.2,
    balanceFactor: 0.92,
    maturityFactor: 0.88,
    lastActivity: '2 hours ago',
    status: 'Active',
    interactions: 47,
    trend: 'up'
  },
  {
    id: 2,
    name: 'Marcus Johnson',
    criScore: 67.8,
    balanceFactor: 0.74,
    maturityFactor: 0.71,
    lastActivity: '1 day ago',
    status: 'Needs Attention',
    interactions: 23,
    trend: 'down'
  },
  {
    id: 3,
    name: 'Elena Rodriguez',
    criScore: 91.3,
    balanceFactor: 0.95,
    maturityFactor: 0.94,
    lastActivity: '30 minutes ago',
    status: 'Excellent',
    interactions: 62,
    trend: 'up'
  }
];

const mockRadarData = [
  { skill: 'React', score: 85 },
  { skill: 'Node.js', score: 78 },
  { skill: 'TypeScript', score: 82 },
  { skill: 'System Design', score: 71 },
  { skill: 'Testing', score: 76 },
  { skill: 'DevOps', score: 68 }
];

const mockAIInsights = [
  {
    id: 1,
    user: 'Marcus Johnson',
    insight: 'Communication skills declining - recommend peer collaboration exercises',
    priority: 'high',
    timestamp: '5 minutes ago'
  },
  {
    id: 2,
    user: 'Team Average',
    insight: 'Backend readiness improved 12% this quarter',
    priority: 'medium',
    timestamp: '1 hour ago'
  },
  {
    id: 3,
    user: 'Sarah Chen',
    insight: 'Ready for senior role promotion based on CRI trajectory',
    priority: 'low',
    timestamp: '2 hours ago'
  }
];

const mockSparklineData = [
  { value: 68 }, { value: 70 }, { value: 69 }, { value: 72 }, { value: 74 }, { value: 72.5 }
];

interface KPICardProps {
  title: string;
  value: number;
  trend: number;
  format?: 'percentage' | 'decimal' | 'score';
  sparklineData?: Array<{ value: number }>;
}

const KPICard: React.FC<KPICardProps> = ({ 
  title, 
  value, 
  trend, 
  format = 'score',
  sparklineData = mockSparklineData 
}) => {
  const formatValue = (val: number) => {
    switch (format) {
      case 'percentage':
        return `${val}%`;
      case 'decimal':
        return val.toFixed(2);
      default:
        return val.toFixed(1);
    }
  };

  const trendColor = trend >= 0 ? 'text-green-600' : 'text-red-600';
  const TrendIcon = trend >= 0 ? ChevronUp : ChevronDown;

  return (
    <Card className="glass-card border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-bold">{formatValue(value)}</div>
            <div className={`flex items-center text-sm ${trendColor}`}>
              <TrendIcon className="h-4 w-4 mr-1" />
              {Math.abs(trend).toFixed(1)}%
            </div>
          </div>
          <div className="w-20 h-12">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#4F46E5" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const PremiumAdminDashboard: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [activeView, setActiveView] = useState<'manager' | 'technical'>('manager');
  const [isOnline, setIsOnline] = useState(true);
  const [lastSync, setLastSync] = useState(new Date());

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setLastSync(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 transition-colors duration-300`}>
      {/* Header */}
      <header className="glass-nav border-b border-white/20 backdrop-blur-xl">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-4">
            <Brain className="h-8 w-8 text-brand" />
            <div>
              <h1 className="text-xl font-bold">AI Score Tracking System</h1>
              <p className="text-sm text-muted-foreground">Enterprise Analytics Dashboard</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Data Freshness Indicator */}
            <div className="flex items-center space-x-2 text-sm">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span className="text-muted-foreground">
                Last sync: {lastSync.toLocaleTimeString()}
              </span>
            </div>
            
            {/* View Toggle */}
            <Tabs value={activeView} onValueChange={(value) => setActiveView(value as 'manager' | 'technical')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manager">Manager View</TabsTrigger>
                <TabsTrigger value="technical">Technical View</TabsTrigger>
              </TabsList>
            </Tabs>
            
            {/* Dark Mode Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleDarkMode}
              className="h-9 w-9 p-0"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {activeView === 'manager' ? (
          <ManagerView />
        ) : (
          <TechnicalView />
        )}
      </main>
    </div>
  );
};

const ManagerView: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard
          title="Career Readiness Index (CRI)"
          value={mockKPIData.criScore}
          trend={mockKPIData.criTrend}
        />
        <KPICard
          title="Balance Factor"
          value={mockKPIData.balanceFactor}
          trend={mockKPIData.balanceTrend}
          format="decimal"
        />
        <KPICard
          title="Maturity Factor"
          value={mockKPIData.maturityFactor}
          trend={mockKPIData.maturityTrend}
          format="decimal"
        />
      </div>

      {/* Team Readiness Chart */}
      <Card className="glass-card border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-brand" />
            <span>Team Readiness by Role</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockTeamReadiness}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="role" />
              <YAxis />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="score" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI Insights Feed */}
      <Card className="glass-card border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5 text-brand" />
            <span>AI Insights & Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockAIInsights.map((insight) => (
              <div key={insight.id} className="flex items-start space-x-3 p-3 rounded-lg bg-white/50 dark:bg-slate-800/50">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  insight.priority === 'high' ? 'bg-red-500' :
                  insight.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{insight.user}</span>
                    <span className="text-xs text-muted-foreground">{insight.timestamp}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{insight.insight}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const TechnicalView: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* System Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass-card border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">API Calls</span>
            </div>
            <div className="text-2xl font-bold mt-2">1,247</div>
            <div className="text-xs text-muted-foreground">Last 24h</div>
          </CardContent>
        </Card>
        
        <Card className="glass-card border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Active Users</span>
            </div>
            <div className="text-2xl font-bold mt-2">342</div>
            <div className="text-xs text-muted-foreground">Currently online</div>
          </CardContent>
        </Card>
        
        <Card className="glass-card border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Eye className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">Sync Status</span>
            </div>
            <div className="text-2xl font-bold mt-2 text-green-600">Live</div>
            <div className="text-xs text-muted-foreground">Real-time updates</div>
          </CardContent>
        </Card>
        
        <Card className="glass-card border-0 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Alerts</span>
            </div>
            <div className="text-2xl font-bold mt-2">3</div>
            <div className="text-xs text-muted-foreground">Require attention</div>
          </CardContent>
        </Card>
      </div>

      {/* Data Table */}
      <Card className="glass-card border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-brand" />
            <span>User Performance Analytics</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium">User</th>
                  <th className="text-left py-3 px-4 font-medium">CRI Score</th>
                  <th className="text-left py-3 px-4 font-medium">Balance Factor</th>
                  <th className="text-left py-3 px-4 font-medium">Maturity Factor</th>
                  <th className="text-left py-3 px-4 font-medium">Interactions</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium">Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {mockUserData.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono">{user.criScore}</span>
                        {user.trend === 'up' ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">{user.balanceFactor}</td>
                    <td className="py-3 px-4 font-mono">{user.maturityFactor}</td>
                    <td className="py-3 px-4">{user.interactions}</td>
                    <td className="py-3 px-4">
                      <Badge variant={
                        user.status === 'Excellent' ? 'default' :
                        user.status === 'Active' ? 'secondary' : 'destructive'
                      }>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{user.lastActivity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Radar Chart */}
      <Card className="glass-card border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5 text-brand" />
            <span>Skill Breakdown Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={mockRadarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="skill" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Skills"
                dataKey="score"
                stroke="#4F46E5"
                fill="#4F46E5"
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default PremiumAdminDashboard;