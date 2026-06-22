import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/slices/authSlice';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import FeedPage from './pages/FeedPage';
import LostItemsPage from './pages/LostItemsPage';
import FoundItemsPage from './pages/FoundItemsPage';
import CreateLostPage from './pages/CreateLostPage';
import CreateFoundPage from './pages/CreateFoundPage';
import ClaimPage from './pages/ClaimPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import SearchPage from './pages/SearchPage';
import NotificationsPage from './pages/NotificationsPage';

// Super Admin
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminClaims from './pages/admin/AdminClaims';
import AdminItems from './pages/admin/AdminItems';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminAISettings from './pages/admin/AdminAISettings';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminColleges from './pages/admin/AdminColleges';

// College Admin
import CollegeAdminLoginPage from './pages/college-admin/CollegeAdminLoginPage';
import CollegeAdminDashboard from './pages/college-admin/CollegeAdminDashboard';
import CollegeAdminUsers from './pages/college-admin/CollegeAdminUsers';
import CollegeAdminItems from './pages/college-admin/CollegeAdminItems';
import CollegeAdminClaims from './pages/college-admin/CollegeAdminClaims';
import CollegeAdminAnalytics from './pages/college-admin/CollegeAdminAnalytics';
import CollegeAdminNotifications from './pages/college-admin/CollegeAdminNotifications';
import CollegeAdminAuditLogs from './pages/college-admin/CollegeAdminAuditLogs';

import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import CollegeAdminRoute from './components/auth/CollegeAdminRoute';
import AppLayout from './components/layout/AppLayout';
import AdminLayout from './components/layout/AdminLayout';
import CollegeAdminLayout from './components/layout/CollegeAdminLayout';

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchMe());
    }
  }, [dispatch, token]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Student app */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/lost-items" element={<LostItemsPage />} />
          <Route path="/found-items" element={<FoundItemsPage />} />
          <Route path="/report-lost" element={<CreateLostPage />} />
          <Route path="/report-found" element={<CreateFoundPage />} />
          <Route path="/claim/:foundItemId" element={<ClaimPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:chatId" element={<ChatPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>

        {/* Super Admin */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/colleges" element={<AdminColleges />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/claims" element={<AdminClaims />} />
          <Route path="/admin/items" element={<AdminItems />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
          <Route path="/admin/ai-settings" element={<AdminAISettings />} />
          <Route path="/admin/notifications" element={<AdminNotifications />} />
        </Route>

        {/* College Admin */}
        <Route path="/college-admin/login" element={<CollegeAdminLoginPage />} />
        <Route element={<CollegeAdminRoute><CollegeAdminLayout /></CollegeAdminRoute>}>
          <Route path="/college-admin" element={<CollegeAdminDashboard />} />
          <Route path="/college-admin/students" element={<CollegeAdminUsers />} />
          <Route path="/college-admin/items" element={<CollegeAdminItems />} />
          <Route path="/college-admin/claims" element={<CollegeAdminClaims />} />
          <Route path="/college-admin/analytics" element={<CollegeAdminAnalytics />} />
          <Route path="/college-admin/notifications" element={<CollegeAdminNotifications />} />
          <Route path="/college-admin/audit-logs" element={<CollegeAdminAuditLogs />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
