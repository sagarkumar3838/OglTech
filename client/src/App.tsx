import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Import pages
import Home from './pages/Home';
import AWSLogin from './pages/AWSLogin';
import Dashboard from './pages/Dashboard';
import Practice from './pages/Practice';
import Evaluation from './pages/Evaluation';
import Profile from './pages/Profile';
import ProfileComplete from './pages/ProfileComplete';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import AdminUploadDashboard from './components/admin/AdminUploadDashboard';
import UserManagementDashboard from './components/admin/UserManagementDashboard';
import AnalyticsDashboard from './components/admin/AnalyticsDashboard';
import LeaderboardDashboard from './components/admin/LeaderboardDashboard';
import AIDashboard from './components/AIDashboard';
import AIAssistant from './pages/AIAssistant';

// Import styles
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={
                <Layout>
                  <Home />
                </Layout>
              } />
              <Route path="/login" element={<AWSLogin />} />

              {/* Protected routes without duplicate generic layout */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />

              <Route path="/practice" element={
                <ProtectedRoute>
                  <Practice />
                </ProtectedRoute>
              } />

              <Route path="/evaluation/:skill/:level" element={
                <ProtectedRoute>
                  <Evaluation />
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />

              <Route path="/profile-complete" element={
                <ProtectedRoute>
                  <ProfileComplete />
                </ProtectedRoute>
              } />

              <Route path="/ai-dashboard" element={
                <ProtectedRoute>
                  <AIDashboard />
                </ProtectedRoute>
              } />

              <Route path="/ai-assistant" element={
                <ProtectedRoute>
                  <AIAssistant />
                </ProtectedRoute>
              } />

              <Route path="/admin/login" element={<AdminLogin />} />

              <Route path="/admin" element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="upload" replace />} />
                <Route path="upload" element={<AdminUploadDashboard />} />
                <Route path="management" element={<UserManagementDashboard />} />
                <Route path="analytics" element={<AnalyticsDashboard />} />
                <Route path="leaderboard" element={<LeaderboardDashboard />} />
              </Route>

              {/* Redirect unknown routes to dashboard for authenticated users, home for others */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;