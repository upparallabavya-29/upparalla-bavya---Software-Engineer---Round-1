import { useEffect, useState, useCallback } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import ConfirmModal from '../../../components/modals/ConfirmModal';
import Pagination from '../../../components/common/Pagination';
import { getStatusBadgeClass, formatDate, truncate } from '../../../utils/helpers';

const TaskMonitoringPage = () => {
  const { tasks, taskPagination, fetchAdminTasks, removeAdminTask, loading } = useAdmin();
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: '', status: '', priority: '' });
  const [deleteModal, setDeleteModal] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadTasks = useCallback(() => {
    const params = { ...filters };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    fetchAdminTasks(params);
  }, [filters, fetchAdminTasks]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await removeAdminTask(deleteModal._id);
      setDeleteModal(null);
      showToast('Task deleted');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete task', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const priorityColor = { High: 'badge-danger', Medium: 'badge-warning', Low: 'badge-success' };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title"><span className="page-title-icon" aria-hidden="true">📋</span> Task Monitoring</h1>
        <div className="badge badge-primary">{taskPagination?.total || 0} tasks</div>
      </div>

      <div className="filters-bar" style={{ marginBottom: '20px' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: '200px', maxWidth: '300px' }}>
          <span className="search-bar-icon">🔍</span>
          <input
            type="text"
            className="form-input"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
        <select className="form-input form-select" style={{ width: '140px' }} value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="InProgress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <select className="form-input form-select" style={{ width: '140px' }} value={filters.priority} onChange={(e) => handleFilterChange('priority', e.target.value)}>
          <option value="">All Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {toast && (
        <div className={`alert alert-${toast.type === 'error' ? 'error' : 'success'}`} style={{ marginBottom: '16px' }}>
          {toast.type === 'error' ? '⚠' : '✅'} {toast.msg}
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', display: 'flex', justifyContent: 'center' }}>
            <div className="spinner spinner-lg"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No tasks found</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{task.title}</div>
                      {task.description && (
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                          {truncate(task.description, 60)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '13px', fontWeight: 500 }}>{task.createdBy?.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{task.createdBy?.email}</div>
                    </td>
                    <td><span className={getStatusBadgeClass(task.status)}>{task.status}</span></td>
                    <td><span className={`badge ${priorityColor[task.priority]}`}>{task.priority}</span></td>
                    <td>{formatDate(task.createdAt)}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setDeleteModal(task)}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        pagination={taskPagination}
        onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
      />

      <ConfirmModal
        isOpen={!!deleteModal}
        title="Delete Task"
        message={`Delete task "${deleteModal?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal(null)}
        confirmText="Delete"
        confirmVariant="danger"
        loading={actionLoading}
      />
    </DashboardLayout>
  );
};

export default TaskMonitoringPage;
