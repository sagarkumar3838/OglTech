
import React, { useState, useEffect } from 'react';
import { ModernDashboardLayout } from './ModernDashboardLayout';
import { ModernStatsCard } from './ModernStatsCard';
import { ModernChart } from './ModernChart';
import { DataTable } from './DataTable';
import { Badge } from '../ui/badge';
import { Users, BookOpen, TrendingUp, Activity, CheckCircle } from 'lucide-react';

const mockStats = {
  totalUsers: 1247,
  totalQuestions: 3456,
  completionRate: 87.5,
  avgScore: 78.2,
  activeUsers: 342,
};

const mockChartData = [
  { name: 'Mon', value: 400 },
  { name: 'Tue', value: 300 },
  { name: 'Wed', value: 200 },
  { name: 'Thu', value: 278 },
  { name: 'Fri', value: 189 },
  { name: 'Sat', value: 239 },
  { name: 'Sun', value: 349 },
];

const mockRecentUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', score: 85, status: 'Active', joinDate: '2024-03-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', score: 92, status: 'Active', joinDate: '2024-03-14' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', score: 78, status: 'Inactive', joinDate: '2024-03-13' },
];

const userTableColumns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'score', label: 'Score', sortable: true, render: (value: number) => <Badge className={value >= 80 ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}>{value}%</Badge> },
  { key: 'status', label: 'Status', render: (value: string) => <Badge className={value === 'Active' ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'}>{value}</Badge> },
  { key: 'joinDate', label: 'Join Date', sortable: true },
];

export const EnhancedAdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ModernDashboardLayout title="Admin Dashboard" subtitle="Monitor your skill evaluation platform performance">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ModernStatsCard title="Total Users" value={mockStats.totalUsers} change={12.5} changeType="increase" icon={<Users className="w-6 h-6" />} color="blue" description="Active registered users" loading={loading} />
          <ModernStatsCard title="Questions Bank" value={mockStats.totalQuestions} change={8.2} changeType="increase" icon={<BookOpen className="w-6 h-6" />} color="green" description="Total available questions" loading={loading} />
          <ModernStatsCard title="Completion Rate" value={`${mockStats.completionRate}%`} change={-2.1} changeType="decrease" icon={<CheckCircle className="w-6 h-6" />} color="purple" description="Average completion rate" loading={loading} />
          <ModernStatsCard title="Average Score" value={`${mockStats.avgScore}%`} change={5.3} changeType="increase" icon={<TrendingUp className="w-6 h-6" />} color="orange" description="Platform average score" loading={loading} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ModernChart title="Weekly Activity" data={mockChartData} type="area" color="#3B82F6" height={300} />
          <ModernChart title="User Distribution" data={[{ name: 'Active', value: 65 }, { name: 'Inactive', value: 25 }, { name: 'New', value: 10 }]} type="pie" height={300} />
        </div>
        <DataTable title="Recent Users" data={mockRecentUsers} columns={userTableColumns} actions={{ view: (row) => console.log('View user:', row), edit: (row) => console.log('Edit user:', row), delete: (row) => console.log('Delete user:', row) }} loading={loading} />
      </div>
    </ModernDashboardLayout>
  );
};