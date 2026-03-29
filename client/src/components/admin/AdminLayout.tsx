import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  BarChart3, 
  Settings, 
  Upload, 
  Brain,
  Code,
  Trophy,
  Target,
  LogOut,
  Menu,
  X,
  Shield,
  Database,
  Activity,
  BookOpen,
  Zap
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/admin/dashboard',
      description: 'Overview & Analytics'
    },
    {
      title: 'CRI System',
      icon: Brain,
      path: '/admin/cri',
      description: 'Cognitive Reasoning Intelligence'
    },
    {
      title: 'User Management',
      icon: Users,
      path: '/admin/users',
      description: 'Manage Users & Roles'
    },
    {
      title: 'Question Bank',
      icon: FileText,
      path: '/admin/questions',
      description: 'Manage Questions & Content'
    },
    {
      title: 'Coding Problems',
      icon: Code,
      path: '/admin/coding',
      description: 'Programming Challenges'
    },
    {
      title: 'Analytics',
      icon: BarChart3,
      path: '/admin/analytics',
      description: 'Performance Metrics'
    },
    {
      title: 'CSV Import',
      icon: Upload,
      path: '/admin/import',
      description: 'Bulk Data Import'
    },
    {
      title: 'Leaderboard',
      icon: Trophy,
      path: '/admin/leaderboard',
      description: 'Rankings & Achievements'
    },
    {
      title: 'Career Paths',
      icon: Target,
      path: '/admin/careers',
      description: 'Career Progression'
    },
    {
      title: 'AI Evaluation',
      icon: Zap,
      path: '/admin/ai-evaluation',
      description: 'AI Assessment System'
    },
    {
      title: 'System Health',
      icon: Activity,
      path: '/admin/health',
      description: 'System Monitoring'
    },
    {
      title: 'Learning Resources',
      icon: BookOpen,
      path: '/admin/resources',
      description: 'Educational Content'
    },
    {
      title: 'Security',
      icon: Shield,
      path: '/admin/security',
      description: 'Access Control & Audit'
    },
    {
      title: 'Database',
      icon: Database,
      path: '/admin/database',
      description: 'Data Management'
    },
    {
      title: 'Settings',
      icon: Settings,
      path: '/admin/settings',
      description: 'System Configuration'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-slate-900 shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">System Management</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* User info */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {user?.email?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                  {user?.email}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Administrator</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                    isActive 
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg" 
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className={cn(
                    "w-5 h-5 transition-transform duration-200",
                    isActive ? "text-white" : "text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300",
                    "group-hover:scale-110"
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "text-sm font-medium truncate",
                      isActive ? "text-white" : ""
                    )}>
                      {item.title}
                    </p>
                    <p className={cn(
                      "text-xs truncate",
                      isActive ? "text-blue-100" : "text-slate-500 dark:text-slate-400"
                    )}>
                      {item.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-700">
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-80">
        {/* Top bar */}
        <div className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {menuItems.find(item => item.path === location.pathname)?.title || 'Admin Panel'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {menuItems.find(item => item.path === location.pathname)?.description || 'System Management'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-xs">
                  {user?.email?.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;