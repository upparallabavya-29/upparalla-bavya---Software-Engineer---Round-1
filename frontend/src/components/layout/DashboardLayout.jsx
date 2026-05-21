import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import './DashboardLayout.css';

const routeTitles = {
  '/tasks': 'My Tasks',
  '/profile': 'Profile',
  '/admin/analytics': 'Analytics Dashboard',
  '/admin/users': 'User Management',
  '/admin/tasks': 'Task Monitoring',
  '/admin/activity': 'Activity Logs',
};

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  const pageTitle = routeTitles[location.pathname] || 'Dashboard';

  return (
    <div className="layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="layout-content">
        {/* Top Bar */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="topbar-hamburger"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              ☰
            </button>
            <span className="topbar-breadcrumb">{pageTitle}</span>
          </div>

          <div className="topbar-right">
            <div className="topbar-badge">
              <span>{isAdmin ? '👑' : '👤'}</span>
              <span>{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="main-content fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
