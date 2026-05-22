import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { AdminProvider } from './context/AdminContext';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import TasksPage from './pages/tasks/TasksPage';
import ProfilePage from './pages/profile/ProfilePage';
import AnalyticsPage from './pages/admin/Analytics/AnalyticsPage';
import UserManagementPage from './pages/admin/UserManagement/UserManagementPage';
import TaskMonitoringPage from './pages/admin/TaskMonitoring/TaskMonitoringPage';
import ActivityLogsPage from './pages/admin/ActivityLogs/ActivityLogsPage';
import { ForbiddenPage, NotFoundPage } from './pages/ErrorPages';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
        <TaskProvider>
          <AdminProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/403" element={<ForbiddenPage />} />

              {/* Protected user routes */}
              <Route
                path="/tasks"
                element={
                  <ProtectedRoute>
                    <TasksPage />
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

              {/* Admin routes */}
              <Route
                path="/admin/analytics"
                element={
                  <AdminRoute>
                    <AnalyticsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <UserManagementPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/tasks"
                element={
                  <AdminRoute>
                    <TaskMonitoringPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/activity"
                element={
                  <AdminRoute>
                    <ActivityLogsPage />
                  </AdminRoute>
                }
              />

              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/tasks" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AdminProvider>
        </TaskProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
  );
}

export default App;
