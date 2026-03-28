import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AWSAuthProvider } from './contexts/AWSAuthContext';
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
import AIDashboard from './components/AIDashboard';
import AIAssistant from './pages/AIAssistant';

// Import styles
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <AWSAuthProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<AWSLogin />} />
              
              {/* Protected routes with layout */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/practice" element={
                <ProtectedRoute>
                  <Layout>
                    <Practice />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/evaluation/:skill/:level" element={
                <ProtectedRoute>
                  <Layout>
                    <Evaluation />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/profile-complete" element={
                <ProtectedRoute>
                  <Layout>
                    <ProfileComplete />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/ai-dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <AIDashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/ai-assistant" element={
                <ProtectedRoute>
                  <Layout>
                    <AIAssistant />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/admin" element={
                <ProtectedRoute>
                  <Layout>
                    <AdminDashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              {/* Redirect unknown routes to dashboard for authenticated users, home for others */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </Router>
      </AWSAuthProvider>
    </ThemeProvider>
  );
}

export default App;