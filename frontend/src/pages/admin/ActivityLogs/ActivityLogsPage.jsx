import { useEffect, useState, useCallback } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import Pagination from '../../../components/common/Pagination';
import { getActionIcon, formatDateTime } from '../../../utils/helpers';

const ACTIVITY_ACTIONS = [
  'LOGIN', 'REGISTER', 'TASK_CREATED', 'TASK_UPDATED',
  'TASK_DELETED', 'USER_DELETED', 'STATUS_CHANGED'
];

const ActivityLogsPage = () => {
  const { activityLogs, logPagination, fetchActivityLogs, loading } = useAdmin();
  const [filters, setFilters] = useState({ page: 1, limit: 15, search: '', action: '' });

  const loadLogs = useCallback(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.action) params.action = filters.action;
    params.page = filters.page;
    params.limit = filters.limit;
    fetchActivityLogs(params);
  }, [filters, fetchActivityLogs]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const actionBadgeMap = {
    LOGIN: 'badge-success',
    REGISTER: 'badge-info',
    TASK_CREATED: 'badge-primary',
    TASK_UPDATED: 'badge-warning',
    TASK_DELETED: 'badge-danger',
    USER_DELETED: 'badge-danger',
    STATUS_CHANGED: 'badge-secondary',
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title"><span className="page-title-icon" aria-hidden="true">📜</span> Activity Logs</h1>
        <div className="badge badge-primary">{logPagination?.total || 0} records</div>
      </div>

      <div className="filters-bar" style={{ marginBottom: '20px' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: '200px', maxWidth: '300px' }}>
          <span className="search-bar-icon">🔍</span>
          <input
            type="text"
            className="form-input"
            placeholder="Search by details..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
        <select
          className="form-input form-select"
          style={{ width: '180px' }}
          value={filters.action}
          onChange={(e) => handleFilterChange('action', e.target.value)}
        >
          <option value="">All Actions</option>
          {ACTIVITY_ACTIONS.map((a) => (
            <option key={a} value={a}>{a.replace('_', ' ')}</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}>
            <div className="spinner spinner-lg"></div>
          </div>
        ) : activityLogs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No activity logs found</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{log.userId?.name || 'Unknown'}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{log.userId?.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${actionBadgeMap[log.action] || 'badge-secondary'}`}>
                        {getActionIcon(log.action)} {log.action}
                      </span>
                    </td>
                    <td style={{ maxWidth: '260px', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                      {log.details}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      {log.ipAddress || '—'}
                    </td>
                    <td>{formatDateTime(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        pagination={logPagination}
        onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
      />
    </DashboardLayout>
  );
};

export default ActivityLogsPage;
