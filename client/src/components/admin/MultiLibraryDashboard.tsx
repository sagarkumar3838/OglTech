import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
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

// Using your existing icon libraries
import { 
  FaUsers, 
  FaChartLine, 
  FaExclamationTriangle,
  FaBrain,
  FaBullseye,
  FaBolt,
  FaEye,
  FaMoon,
  FaSun,
  FaWifi,
  FaChevronUp,
  FaChevronDown
} from 'react-icons/fa';

import { 
  UserIcon as HiOutlineUsers,
  CogIcon as HiOutlineCog,
  ChartBarIcon as HiOutlineChartBar,
  ExclamationTriangleIcon as HiOutlineExclamationTriangle
} from '@heroicons/react/24/outline';

// Mock data (same as before)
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
  icon: React.ReactNode;
}

const KPICard: React.FC<KPICardProps> = ({ 
  title, 
  value, 
  trend, 
  format = 'score',
  sparklineData = mockSparklineData,
  icon 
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

  const trendColor = trend >= 0 ? 'text-success' : 'text-error';
  const TrendIcon = trend >= 0 ? FaChevronUp : FaChevronDown;

  return (
    <motion.div 
      className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300"
      whileHover={{ y: -4 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="card-body">
        <div className="flex items-center justify-between mb-2">
          <div className="text-primary text-2xl">{icon}</div>
          <div className="w-16 h-8">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#570df8" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <h3 className="card-title text-sm opacity-70">{title}</h3>
        <div className="flex items-center justify-between">
          <div className="text-3xl font-bold">{formatValue(value)}</div>
          <div className={`flex items-center text-sm ${trendColor}`}>
            <TrendIcon className="w-4 h-4 mr-1" />
            {Math.abs(trend).toFixed(1)}%
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const MultiLibraryDashboard: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [activeView, setActiveView] = useState<'manager' | 'technical'>('manager');
  const [isOnline, setIsOnline] = useState(true);
  const [lastSync, setLastSync] = useState(new Date());

  useEffect(() => {
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    
    // Simulate real-time updates
    const interval = setInterval(() => {
      setLastSync(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="min-h-screen bg-base-200">
      {/* DaisyUI Navbar */}
      <div className="navbar bg-base-100 shadow-lg">
        <div className="navbar-start">
          <div className="flex items-center space-x-3">
            <FaBrain className="text-3xl text-primary" />
            <div>
              <h1 className="text-xl font-bold">AI Score Tracking System</h1>
              <p className="text-sm opacity-70">Enterprise Analytics Dashboard</p>
            </div>
          </div>
        </div>
        
        <div className="navbar-center">
          {/* DaisyUI Tabs for view switching */}
          <div className="tabs tabs-boxed">
            <button 
              className={`tab ${activeView === 'manager' ? 'tab-active' : ''}`}
              onClick={() => setActiveView('manager')}
            >
              <HiOutlineUsers className="w-4 h-4 mr-2" />
              Manager View
            </button>
            <button 
              className={`tab ${activeView === 'technical' ? 'tab-active' : ''}`}
              onClick={() => setActiveView('technical')}
            >
              <HiOutlineCog className="w-4 h-4 mr-2" />
              Technical View
            </button>
          </div>
        </div>
        
        <div className="navbar-end">
          <div className="flex items-center space-x-4">
            {/* Status indicator using DaisyUI badge */}
            <div className="flex items-center space-x-2">
              <FaWifi className={`w-4 h-4 ${isOnline ? 'text-success' : 'text-error'}`} />
              <span className="text-sm opacity-70">
                Last sync: {lastSync.toLocaleTimeString()}
              </span>
            </div>
            
            {/* DaisyUI Theme toggle */}
            <label className="swap swap-rotate">
              <input 
                type="checkbox" 
                onChange={toggleDarkMode}
                checked={darkMode}
              />
              <FaSun className="swap-on fill-current w-6 h-6" />
              <FaMoon className="swap-off fill-current w-6 h-6" />
            </label>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="p-6">
        <AnimatePresence mode="wait">
          {activeView === 'manager' ? (
            <ManagerView key="manager" />
          ) : (
            <TechnicalView key="technical" />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

const ManagerView: React.FC = () => {
  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
    >
      {/* KPI Cards using DaisyUI + Framer Motion */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <KPICard
          title="Career Readiness Index (CRI)"
          value={mockKPIData.criScore}
          trend={mockKPIData.criTrend}
          icon={<FaBullseye />}
        />
        <KPICard
          title="Balance Factor"
          value={mockKPIData.balanceFactor}
          trend={mockKPIData.balanceTrend}
          format="decimal"
          icon={<FaChartLine />}
        />
        <KPICard
          title="Maturity Factor"
          value={mockKPIData.maturityFactor}
          trend={mockKPIData.maturityTrend}
          format="decimal"
          icon={<FaChartLine />}
        />
      </div>

      {/* Team Readiness Chart using DaisyUI card */}
      <motion.div 
        className="card bg-base-100 shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="card-body">
          <h2 className="card-title">
            <HiOutlineChartBar className="w-6 h-6 text-primary" />
            Team Readiness by Role
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mockTeamReadiness}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="role" />
              <YAxis />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--b1))',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="score" fill="hsl(var(--p))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* AI Insights using DaisyUI alerts */}
      <motion.div 
        className="card bg-base-100 shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="card-body">
          <h2 className="card-title">
            <FaBolt className="w-6 h-6 text-primary" />
            AI Insights & Recommendations
          </h2>
          <div className="space-y-4">
            {mockAIInsights.map((insight, index) => (
              <motion.div 
                key={insight.id}
                className={`alert ${
                  insight.priority === 'high' ? 'alert-error' :
                  insight.priority === 'medium' ? 'alert-warning' : 'alert-success'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <HiOutlineExclamationTriangle className="w-6 h-6" />
                <div>
                  <div className="font-bold">{insight.user}</div>
                  <div className="text-sm">{insight.insight}</div>
                </div>
                <div className="text-xs opacity-70">{insight.timestamp}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const TechnicalView: React.FC = () => {
  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* System Status using DaisyUI stats */}
      <div className="stats stats-vertical lg:stats-horizontal shadow-xl w-full">
        <div className="stat">
          <div className="stat-figure text-primary">
            <FaChartLine className="w-8 h-8" />
          </div>
          <div className="stat-title">API Calls</div>
          <div className="stat-value">1,247</div>
          <div className="stat-desc">Last 24h</div>
        </div>
        
        <div className="stat">
          <div className="stat-figure text-secondary">
            <FaUsers className="w-8 h-8" />
          </div>
          <div className="stat-title">Active Users</div>
          <div className="stat-value">342</div>
          <div className="stat-desc">Currently online</div>
        </div>
        
        <div className="stat">
          <div className="stat-figure text-accent">
            <FaEye className="w-8 h-8" />
          </div>
          <div className="stat-title">Sync Status</div>
          <div className="stat-value text-success">Live</div>
          <div className="stat-desc">Real-time updates</div>
        </div>
        
        <div className="stat">
          <div className="stat-figure text-warning">
            <FaExclamationTriangle className="w-8 h-8" />
          </div>
          <div className="stat-title">Alerts</div>
          <div className="stat-value">3</div>
          <div className="stat-desc">Require attention</div>
        </div>
      </div>

      {/* Data Table using DaisyUI table */}
      <motion.div 
        className="card bg-base-100 shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="card-body">
          <h2 className="card-title">
            <HiOutlineCog className="w-6 h-6 text-primary" />
            User Performance Analytics
          </h2>
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>User</th>
                  <th>CRI Score</th>
                  <th>Balance Factor</th>
                  <th>Maturity Factor</th>
                  <th>Interactions</th>
                  <th>Status</th>
                  <th>Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {mockUserData.map((user) => (
                  <motion.tr 
                    key={user.id}
                    className="hover"
                    whileHover={{ backgroundColor: 'hsl(var(--b2))' }}
                  >
                    <td>
                      <div className="flex items-center space-x-3">
                        <div className="avatar placeholder">
                          <div className="bg-primary text-primary-content rounded-full w-8">
                            <span className="text-xs">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div className="font-bold">{user.name}</div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono">{user.criScore}</span>
                        {user.trend === 'up' ? (
                          <FaChevronUp className="w-4 h-4 text-success" />
                        ) : (
                          <FaChevronDown className="w-4 h-4 text-error" />
                        )}
                      </div>
                    </td>
                    <td className="font-mono">{user.balanceFactor}</td>
                    <td className="font-mono">{user.maturityFactor}</td>
                    <td>{user.interactions}</td>
                    <td>
                      <div className={`badge ${
                        user.status === 'Excellent' ? 'badge-success' :
                        user.status === 'Active' ? 'badge-primary' : 'badge-error'
                      }`}>
                        {user.status}
                      </div>
                    </td>
                    <td className="opacity-70">{user.lastActivity}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      {/* Radar Chart */}
      <motion.div 
        className="card bg-base-100 shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="card-body">
          <h2 className="card-title">
            <FaBullseye className="w-6 h-6 text-primary" />
            Skill Breakdown Analysis
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={mockRadarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="skill" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Skills"
                dataKey="score"
                stroke="hsl(var(--p))"
                fill="hsl(var(--p))"
                fillOpacity={0.1}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default MultiLibraryDashboard;