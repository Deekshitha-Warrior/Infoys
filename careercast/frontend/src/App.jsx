import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import ResumeUploadPage from "./pages/ResumeUploadPage";
import IntelligencePage from "./pages/IntelligencePage";
import ProgressPage from "./pages/ProgressPage";
import { ThemeProvider } from "./context/ThemeContext";
import { SettingsPage, HelpPage } from "./pages/AccountPages";
import { AssessmentsPage, InterviewPage } from "./pages/PracticePages";
import {
  CertificatesPage,
  OpportunitiesPage,
  SearchPage,
  NotificationsPage,
} from "./pages/ResourcePages";
import "./standard.css";
import "./extensions.css";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {[
            ["settings", SettingsPage],
            ["help", HelpPage],
            ["assessments", AssessmentsPage],
            ["interview", InterviewPage],
            ["certificates", CertificatesPage],
            ["opportunities", OpportunitiesPage],
            ["search", SearchPage],
            ["notifications", NotificationsPage],
            ["progress", ProgressPage],
          ].map(([path, Page]) => (
            <Route
              key={path}
              path={`/${path}`}
              element={
                <ProtectedRoute>
                  <Page />
                </ProtectedRoute>
              }
            />
          ))}
          {["careers", "skills", "learning", "models"].map((path) => (
            <Route
              key={path}
              path={`/${path}`}
              element={
                <ProtectedRoute>
                  <IntelligencePage />
                </ProtectedRoute>
              }
            />
          ))}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume"
            element={
              <ProtectedRoute>
                <ResumeUploadPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}
