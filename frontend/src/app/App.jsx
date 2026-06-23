import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LandingPage from "../pages/LandingPage.jsx";
import Login from "../pages/auth/Login.jsx";
import SignUp from "../pages/auth/SignUp.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";

/* ONBOARDING REMOVED */

/* DASHBOARD & SITE VIEW */
import Dashboard from "../pages/dashboard/Dashboard.jsx";
import SiteView from "../pages/SiteView.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import AdminRoute from "../components/AdminRoute.jsx";
import Welcome from "../pages/onboarding/Welcome.jsx";
import Setup from "../pages/onboarding/Setup.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import NotFound from "../pages/NotFound.jsx";

import { BusinessProvider } from "../context/BusinessContext.jsx";

export default function App() {
  useEffect(() => {
    const handleStorageChange = (e) => {
      // Synchronize logout: If token is removed in one tab, logout in all tabs
      if (e.key === 'token' && !e.newValue) {
        window.location.href = '/login';
      }
      // Synchronize login: If token is added in one tab, redirect others to dashboard
      if (e.key === 'token' && e.newValue) {
        if (window.location.pathname === '/login' || window.location.pathname === '/signup' || window.location.pathname === '/') {
          window.location.href = '/dashboard';
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <BusinessProvider>
      <Routes>
        {/* LANDING PAGE */}
        <Route path="/" element={<LandingPage />} />

        {/* AUTH */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ONBOARDING */}
        <Route path="/welcome" element={<ProtectedRoute><Welcome /></ProtectedRoute>} />
        <Route path="/setup" element={<ProtectedRoute><Setup /></ProtectedRoute>} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin-dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* PUBLIC SITE VIEW */}
        <Route path="/site/:domainName" element={<SiteView />} />
        <Route path="/site/:domainName/:page" element={<SiteView />} />
        <Route path="/site/:domainName/:page/:slug" element={<SiteView />} />
        <Route path="/site/:domainName/search/:keyword" element={<SiteView />} />

        {/* DASHBOARD SITE VIEW (Preserves dashboard in URL) */}
        <Route path="/dashboard/site/:domainName" element={<SiteView />} />
        <Route path="/dashboard/site/:domainName/:page" element={<SiteView />} />
        <Route path="/dashboard/site/:domainName/:page/:slug" element={<SiteView />} />
        <Route path="/dashboard/site/:domainName/search/:keyword" element={<SiteView />} />

        {/* 404 NOT FOUND PAGE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BusinessProvider>
  );
}