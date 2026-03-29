import React from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import ComprehensiveAdminDashboard from '../../components/admin/ComprehensiveAdminDashboard';

const AdminDashboard: React.FC = () => {
  return (
    <AdminLayout>
      <ComprehensiveAdminDashboard />
    </AdminLayout>
  );
};

export default AdminDashboard;