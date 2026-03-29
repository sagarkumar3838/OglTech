/**
 * DevAdminRoute — bypasses admin_profiles check for local development.
 * ONLY active when VITE_DEV_ADMIN_BYPASS=true in client/.env
 * Remove or set to false before deploying to production.
 */
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AdminProtectedRoute from './AdminProtectedRoute';

interface Props { children: React.ReactNode; }

const DEV_BYPASS = import.meta.env.VITE_DEV_ADMIN_BYPASS === 'true';

const DevAdminRoute: React.FC<Props> = ({ children }) => {
  const { user, loading } = useAuth();

  if (!DEV_BYPASS) {
    // Production: use real admin check
    return <AdminProtectedRoute>{children}</AdminProtectedRoute>;
  }

  // Dev bypass: just need to be logged in
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return <>{children}</>;
};

export default DevAdminRoute;
