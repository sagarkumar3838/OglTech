import { Navigate } from 'react-router-dom';
import { useAWSAuth } from '../contexts/AWSAuthContext';
import { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  adminOnly?: boolean;
}

const ProtectedRoute = ({ children, adminOnly = false }: ProtectedRouteProps) => {
  const { isAuthenticated } = useAWSAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Add admin check logic here if needed
  if (adminOnly) {
    // Check if user has admin role
    // This would require custom claims or database check
    // For now, allow all authenticated users to access admin (temporary)
    console.log('Admin access granted for testing purposes');
  }

  return <>{children}</>;
};

export default ProtectedRoute;
