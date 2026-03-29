// ============================================================
// AWS Authentication Context - TEMPORARILY DISABLED
// Reason: AWS API Gateway is pending activation (24hrs).
// Authentication is now handled by Supabase (AuthContext.tsx).
// To re-enable: uncomment this file and swap AuthProvider back
// to AWSAuthProvider in App.tsx.
// ============================================================

/*
// AWS Authentication Context - Production-ready auth management
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import awsApiService, { AuthResponse } from '../services/awsApiService';

interface User {
  userId: string;
  email: string;
  displayName: string;
  profileComplete: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AWSAuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if user has a valid token
      if (awsApiService.isAuthenticated()) {
        const userData = await awsApiService.verifyToken();
        setUser(userData);
      }
    } catch (error: any) {
      console.warn('Token verification failed:', error.message);
      // Clear invalid token
      await awsApiService.logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const response: AuthResponse = await awsApiService.login(email, password);
      setUser(response.user);
    } catch (error: any) {
      setError(error.message || 'Login failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, displayName: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const response: AuthResponse = await awsApiService.register(email, password, displayName);
      setUser(response.user);
    } catch (error: any) {
      setError(error.message || 'Registration failed');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await awsApiService.logout();
      setUser(null);
    } catch (error: any) {
      console.warn('Logout error:', error.message);
      // Clear user state even if API call fails
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      if (awsApiService.isAuthenticated()) {
        const userData = await awsApiService.verifyToken();
        setUser(userData);
      }
    } catch (error: any) {
      console.warn('User refresh failed:', error.message);
      setUser(null);
    }
  };

  const clearError = (): void => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    clearError,
    refreshUser,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAWSAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAWSAuth must be used within an AWSAuthProvider');
  }
  return context;
};

// HOC for protected routes
export const withAWSAuth = <P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => {
    const { user, loading } = useAWSAuth();

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-brand"></div>
        </div>
      );
    }

    if (!user) {
      window.location.href = '/login';
      return null;
    }

    return <Component {...props} />;
  };
};

export default AuthContext;
*/