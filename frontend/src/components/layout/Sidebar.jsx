import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './Sidebar.css';

const NavItem = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
  >
    <span className="sidebar-icon">{icon}</span>
    <span>{label}</span>
  </NavLink>
);

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">TM</div>
          <div>
            <div className="sidebar-logo-text">TaskManager</div>
            <div className="sidebar-logo-sub">Production Grade</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {isAdmin ? (
            <>
              <div className="sidebar-section-title">Admin</div>
              <NavItem to="/admin/analytics" icon="📊" label="Analytics" />
              <NavItem to="/admin/users" icon="👥" label="User Management" />
              <NavItem to="/admin/tasks" icon="📋" label="Task Monitoring" />
              <NavItem to="/admin/activity" icon="📜" label="Activity Logs" />
              <div className="sidebar-section-title">Tasks</div>
              <NavItem to="/tasks" icon="✅" label="All Tasks" />
            </>
          ) : (
            <>
              <div className="sidebar-section-title">My Space</div>
              <NavItem to="/tasks" icon="✅" label="My Tasks" />
              <NavItem to="/profile" icon="👤" label="Profile" />
            </>
          )}
        </nav>

        {/* User Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-full btn-sm" onClick={toggleTheme} style={{ marginBottom: '8px' }}>
            {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
          <button className="btn btn-secondary btn-full btn-sm" onClick={logout}>
            🚪 Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
