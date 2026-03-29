import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Users, FileText, TrendingUp, Activity, Upload, Search, BarChart3, Medal } from 'lucide-react';
import { adminService, AdminStats } from '../services/adminService';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const location = useLocation();

  useEffect(() => {
    adminService.getAdminStats().then(data => setStats(data)).catch(console.error);
  }, []);

  const adminNavLinks = [
    { to: '/admin/upload', icon: Upload, label: 'Upload CSV Bank' },
    { to: '/admin/management', icon: Users, label: 'User Management' },
    { to: '/admin/analytics', icon: BarChart3, label: 'Analytics Insights' },
    { to: '/admin/leaderboard', icon: Medal, label: 'Leaderboard & CVs' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800">
      
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 hidden md:block">
        <div className="p-6">
          <h2 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            Admin Menu
          </h2>
          <nav className="space-y-1">
            {adminNavLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-500'}`} />
                  {link.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Global Mini Stats Widget on Sidebar */}
        <div className="mt-auto p-6">
          <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border border-indigo-100 dark:border-indigo-800/30 p-4">
            <h3 className="text-sm font-semibold text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Platform Pulse
            </h3>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Total Users</span>
                <span className="font-bold text-gray-900 dark:text-white">{stats?.totalUsers || '-'}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Questions</span>
                <span className="font-bold text-gray-900 dark:text-white">{stats?.totalQuestions || '-'}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-y-auto">
        {/* Top bar for mobile nav toggle could go here */}
        <div className="max-w-7xl mx-auto">
          {/* Nested routes are rendered here */}
          <Outlet />
        </div>
      </main>

    </div>
  );
}