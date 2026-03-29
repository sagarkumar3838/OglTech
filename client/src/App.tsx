import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { HelmetProvider, Helmet } from 'react-helmet-async';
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
import Leaderboard from './pages/Leaderboard';
import Achievements from './pages/Achievements';
import LearningPath from './pages/LearningPath';
import { SystemDesignAdminDashboard } from './components/admin/SystemDesignAdminDashboard';
import AdminLogin from './pages/AdminLogin';
import AIDashboard from './components/AIDashboard';
import AIAssistant from './pages/AIAssistant';
import AIEvaluationSimple from './pages/AIEvaluationSimple';
import PremiumDashboard from './pages/PremiumDashboard';
import MultiLibraryDashboardPage from './pages/MultiLibraryDashboard';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import DevAdminRoute from './components/DevAdminRoute';
import AdminAnalytics from './pages/AdminAnalytics';
import CareerRecommendations from './pages/CareerRecommendations';
import Onboarding from './pages/Onboarding';
import CareerSelection from './pages/CareerSelection';
import { AIEvaluationFlow } from './features/ai-evaluation/components/AIEvaluationFlow';
import { EvaluationProvider } from './features/ai-evaluation/context/EvaluationContext';
import AdminAIEvaluationDashboard from './pages/admin/AdminAIEvaluationDashboard';
import QuestionsDatabase from './pages/QuestionsDatabase';
import AIEvalDashboard from './pages/admin/AIEvalDashboard';

// Import Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import CRISystemPage from './pages/admin/CRISystemPage';
import UserManagementPage from './pages/admin/UserManagementPage';

// Import styles
import './index.css';
import CRICalculationPage from './pages/CRICalculationPage';

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthProvider>
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="App">
              <Helmet>
                <title>SkillEval | AI-Powered Skill Evaluation Platform</title>
                <meta name="description" content="Evaluate your technical skills with AI-driven assessments, real-time feedback, and personalized learning paths." />
              </Helmet>
              <Routes>
                {/* ... existing routes ... */}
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

              <Route path="/career-recommendations" element={
                <ProtectedRoute>
                  <CareerRecommendations />
                </ProtectedRoute>
              } />

              <Route path="/onboarding" element={
                <ProtectedRoute>
                  <Onboarding />
                </ProtectedRoute>
              } />

              <Route path="/career-selection" element={
                <ProtectedRoute>
                  <CareerSelection />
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

              <Route path="/leaderboard" element={
                <ProtectedRoute>
                  <Leaderboard />
                </ProtectedRoute>
              } />

              <Route path="/achievements" element={
                <ProtectedRoute>
                  <Achievements />
                </ProtectedRoute>
              } />

              <Route path="/learning-path" element={
                <ProtectedRoute>
                  <LearningPath />
                </ProtectedRoute>
              } />

              <Route path="/admin-analytics" element={
                <DevAdminRoute>
                  <AdminAnalytics />
                </DevAdminRoute>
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

              <Route path="/ai-evaluation" element={
                <ProtectedRoute>
                  <EvaluationProvider>
                    <AIEvaluationFlow />
                  </EvaluationProvider>
                </ProtectedRoute>
              } />

              <Route path="/dashboard/ai-evaluation" element={
                <ProtectedRoute>
                  <EvaluationProvider>
                    <AIEvaluationFlow />
                  </EvaluationProvider>
                </ProtectedRoute>
              } />

              <Route path="/premium-dashboard" element={
                <ProtectedRoute>
                  <PremiumDashboard />
                </ProtectedRoute>
              } />

              <Route path="/multi-dashboard" element={
                <ProtectedRoute>
                  <MultiLibraryDashboardPage />
                </ProtectedRoute>
              } />

              <Route path="/cri-calculation" element={
                <ProtectedRoute>
                  <CRICalculationPage />
                </ProtectedRoute>
              } />

              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Admin Routes - All protected by AdminProtectedRoute */}
              <Route path="/admin" element={
                <DevAdminRoute>
                  <AdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/dashboard" element={
                <DevAdminRoute>
                  <AdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/cri" element={
                <DevAdminRoute>
                  <CRISystemPage />
                </DevAdminRoute>
              } />

              <Route path="/admin/users" element={
                <DevAdminRoute>
                  <UserManagementPage />
                </DevAdminRoute>
              } />

              <Route path="/admin/questions" element={
                <DevAdminRoute>
                  <QuestionsDatabase />
                </DevAdminRoute>
              } />

              <Route path="/admin/coding" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/analytics" element={
                <DevAdminRoute>
                  <AdminAnalytics />
                </DevAdminRoute>
              } />

              <Route path="/admin/import" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/leaderboard" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/careers" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/ai-evaluation" element={
                <DevAdminRoute>
                  <AdminAIEvaluationDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/ai-eval" element={
                <DevAdminRoute>
                  <AIEvalDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/health" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/resources" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/security" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/database" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              <Route path="/admin/settings" element={
                <DevAdminRoute>
                  <SystemDesignAdminDashboard />
                </DevAdminRoute>
              } />

              {/* Redirect unknown routes to dashboard for authenticated users, home for others */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </div>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
