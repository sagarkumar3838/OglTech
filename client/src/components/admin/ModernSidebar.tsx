import React from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/button';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  Upload,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Code,
} from 'lucide-react';

interface ModernSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

const sidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/admin' },
  { id: 'users', label: 'Users', icon: <Users className="w-5 h-5" />, path: '/admin/users' },
  { id: 'questions', label: 'Questions', icon: <BookOpen className="w-5 h-5" />, path: '/admin/questions' },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, path: '/admin/analytics' },
  { id: 'uploads', label: 'CSV Upload', icon: <Upload className="w-5 h-5" />, path: '/admin/upload' },
  { id: 'security', label: 'Security', icon: <Shield className="w-5 h-5" />, path: '/admin/security' },
];

export const ModernSidebar: React.FC<ModernSidebarProps> = ({ collapsed = false, onToggle }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <motion.div
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="h-screen bg-slate-900/80 backdrop-blur-xl border-r border-white/10 flex flex-col"
    >
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Code className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-white">SkillEval</h2>
                <p className="text-xs text-gray-400">Admin Panel</p>
              </div>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={onToggle} className="text-gray-400 hover:text-white hover:bg-slate-800/50 p-2">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-2 overflow-y-auto">
        {sidebarItems.map((item) => {
          const active = isActive(item.path);
          return (
            <motion.div key={item.id} whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
              <Link
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className={active ? 'text-blue-400' : 'text-gray-500'}>{item.icon}</div>
                {!collapsed && <span className="font-medium truncate">{item.label}</span>}
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10 space-y-2">
        <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
          <Link to="/admin/settings" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800/50 transition-all duration-200">
            <Settings className="w-5 h-5" />
            {!collapsed && <span className="font-medium">Settings</span>}
          </Link>
        </motion.div>
        <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200">
            <LogOut className="w-5 h-5" />
            {!collapsed && <span className="font-medium">Logout</span>}
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};