
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ModernSidebar } from './ModernSidebar';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Search, Bell, User, Menu } from 'lucide-react';

interface ModernDashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const ModernDashboardLayout: React.FC<ModernDashboardLayoutProps> = ({
  children,
  title = 'Dashboard',
  subtitle,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="flex">
        <ModernSidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
        <div className="flex-1 flex flex-col min-h-screen">
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/60 backdrop-blur-xl border-b border-white/10 px-6 py-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="sm" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="lg:hidden text-gray-400 hover:text-white">
                  <Menu className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-white">{title}</h1>
                  {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="relative hidden md:block">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input placeholder="Search..." className="pl-10 w-64 bg-slate-800/50 border-white/10 text-white placeholder:text-gray-400" />
                </div>
                <Button variant="ghost" size="sm" className="relative text-gray-400 hover:text-white">
                  <Bell className="w-5 h-5" />
                  <Badge className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 min-w-0 h-5">3</Badge>
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center gap-2 text-gray-400 hover:text-white">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="hidden md:block">Admin</span>
                </Button>
              </div>
            </div>
          </motion.header>
          <main className="flex-1 p-6 overflow-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
};