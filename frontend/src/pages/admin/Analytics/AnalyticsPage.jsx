import { useEffect } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Analytics.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const StatCard = ({ icon, label, value, colorClass }) => (
  <div className="stat-card">
    <div className={`stat-icon ${colorClass}`}>{icon}</div>
    <div>
      <div className="stat-number">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

const AnalyticsPage = () => {
  const { analytics, fetchAnalytics, loading } = useAdmin();

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading && !analytics) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
          <div className="spinner spinner-lg"></div>
        </div>
      </DashboardLayout>
    );
  }

  const taskStatusData = analytics ? [
    { name: 'Pending', value: analytics.tasks.pending, color: '#f59e0b' },
    { name: 'In Progress', value: analytics.tasks.inProgress, color: '#6366f1' },
    { name: 'Completed', value: analytics.tasks.completed, color: '#10b981' },
  ] : [];

  const userGrowthData = analytics?.userGrowth?.map((d) => ({
    name: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`,
    users: d.count,
  })) || [];

  const priorityData = analytics ? [
    { name: 'High', value: analytics.tasks.byPriority?.high || 0 },
    { name: 'Medium', value: analytics.tasks.byPriority?.medium || 0 },
    { name: 'Low', value: analytics.tasks.byPriority?.low || 0 },
  ] : [];

  return (
    <DashboardLayout>
      <div className="analytics-page">
        <div className="page-header">
          <h1 className="page-title"><span className="page-title-icon" aria-hidden="true">📊</span> Analytics Dashboard</h1>
        </div>

        {/* User Stats */}
        <div className="section-label">User Overview</div>
        <div className="stats-grid">
          <StatCard icon="👥" label="Total Users" value={analytics?.users?.total} colorClass="stat-icon-blue" />
          <StatCard icon="✅" label="Active Users" value={analytics?.users?.active} colorClass="stat-icon-green" />
          <StatCard icon="⛔" label="Inactive Users" value={analytics?.users?.inactive} colorClass="stat-icon-red" />
        </div>

        {/* Task Stats */}
        <div className="section-label" style={{ marginTop: '24px' }}>Task Overview</div>
        <div className="stats-grid">
          <StatCard icon="📋" label="Total Tasks" value={analytics?.tasks?.total} colorClass="stat-icon-purple" />
          <StatCard icon="⏳" label="Pending Tasks" value={analytics?.tasks?.pending} colorClass="stat-icon-yellow" />
          <StatCard icon="🔄" label="In Progress" value={analytics?.tasks?.inProgress} colorClass="stat-icon-blue" />
          <StatCard icon="🏁" label="Completed" value={analytics?.tasks?.completed} colorClass="stat-icon-green" />
        </div>

        {/* Charts */}
        <div className="charts-grid">
          {/* Task Status Pie Chart */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Task Status Distribution</h3>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={taskStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {taskStatusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    color: 'var(--color-text-primary)',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Priority Bar Chart */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Tasks by Priority</h3>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    color: 'var(--color-text-primary)',
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {priorityData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* User Growth Chart */}
          {userGrowthData.length > 0 && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-header">
                <h3 className="card-title">User Growth (Monthly)</h3>
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--color-bg-card)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                      color: 'var(--color-text-primary)',
                    }}
                  />
                  <Bar dataKey="users" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        {analytics?.recentActivity?.length > 0 && (
          <div className="card" style={{ marginTop: '24px' }}>
            <div className="card-header">
              <h3 className="card-title">Recent Activity</h3>
            </div>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentActivity.map((log) => (
                    <tr key={log._id}>
                      <td>{log.userId?.name || 'Unknown'}</td>
                      <td><span className="badge badge-primary">{log.action}</span></td>
                      <td>{log.details}</td>
                      <td>{new Date(log.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AnalyticsPage;
