import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import { Toaster } from 'react-hot-toast';
import './i18n';

// Auth
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

// User Pages
import UserDashboard from './pages/user/UserDashboard';
import Attendance from './pages/user/Attendance';
import Membership from './pages/user/Membership';
import Progress from './pages/user/Progress';
import Workouts from './pages/user/Workouts';
import AIAssistant from './pages/user/AIAssistant';
import DietPlanner from './pages/user/DietPlanner';
import Leaderboard from './pages/user/Leaderboard';
import Community from './pages/user/Community';
import Events from './pages/user/Events';
import Feedback from './pages/user/Feedback';
import Settings from './pages/user/Settings';
import PersonalTraining from './pages/user/PersonalTraining';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import MemberManagement from './pages/admin/MemberManagement';
import AdminAttendance from './pages/admin/AdminAttendance';
import AdminPayments from './pages/admin/AdminPayments';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';
import AdminEvents from './pages/admin/AdminEvents';
import AdminReports from './pages/admin/AdminReports';
import AdminNotifications from './pages/admin/AdminNotifications';
import TrainerManagement from './pages/admin/TrainerManagement';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                backdropFilter: 'blur(20px)',
                borderRadius: '12px',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
          <Routes>
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />

            {/* User Routes */}
            <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="membership" element={<Membership />} />
              <Route path="progress" element={<Progress />} />
              <Route path="workouts" element={<Workouts />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
              <Route path="diet-planner" element={<DietPlanner />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="community" element={<Community />} />
              <Route path="events" element={<Events />} />
              <Route path="feedback" element={<Feedback />} />
              <Route path="personal-training" element={<PersonalTraining />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<ProtectedRoute adminOnly><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="members" element={<MemberManagement />} />
              <Route path="attendance" element={<AdminAttendance />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="announcements" element={<AdminAnnouncements />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="reports" element={<AdminReports />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="trainers" element={<TrainerManagement />} />
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
