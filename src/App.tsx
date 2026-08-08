import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

import { PublicLayout } from './components/layout/PublicLayout';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { OnboardingPage } from './pages/auth/OnboardingPage';

import { Dashboard } from './pages/Dashboard';
import { ResumeAnalyzer } from './pages/ResumeAnalyzer';
import { CareerMatching } from './pages/CareerMatching';
import { SkillGapAnalysis } from './pages/SkillGapAnalysis';
import { LearningRecommendations } from './pages/LearningRecommendations';
import { CareerRoadmap } from './pages/CareerRoadmap';
import { JobSearch } from './pages/JobSearch';
import { SalaryIntelligence } from './pages/SalaryIntelligence';
import { AICareerCoach } from './pages/AICareerCoach';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProfileSettings } from './pages/ProfileSettings';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Landing Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
            </Route>

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />

            {/* Authenticated SaaS Application Routes */}
            <Route path="/app" element={<AppLayout />}>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="profile" element={<ProfileSettings />} />
              <Route path="resume" element={<ResumeAnalyzer />} />
              <Route path="career-match" element={<CareerMatching />} />
              <Route path="skill-gap" element={<SkillGapAnalysis />} />
              <Route path="learning" element={<LearningRecommendations />} />
              <Route path="roadmap" element={<CareerRoadmap />} />
              <Route path="jobs" element={<JobSearch />} />
              <Route path="salary" element={<SalaryIntelligence />} />
              <Route path="ai-coach" element={<AICareerCoach />} />
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="settings" element={<ProfileSettings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};
