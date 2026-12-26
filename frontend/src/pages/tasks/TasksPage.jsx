import { useEffect, useState, useCallback } from 'react';
import { useTask } from '../../context/TaskContext';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import TaskFormModal from '../../components/modals/TaskFormModal';
import ConfirmModal from '../../components/modals/ConfirmModal';
import Pagination from '../../components/common/Pagination';
import { getStatusBadgeClass, formatDate, truncate } from '../../utils/helpers';
import './Tasks.css';

const TasksPage = () => {
  const { tasks, pagination, loading, error, fetchTasks, addTask, editTask, removeTask } = useTask();
  const { isAdmin } = useAuth();

  const [filters, setFilters] = useState({ page: 1, limit: 12, search: '', status: '', priority: '' });
  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadTasks = useCallback(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.priority) params.priority = filters.priority;
    params.page = filters.page;
    params.limit = filters.limit;
    fetchTasks(params);
  }, [filters, fetchTasks]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleCreate = async (data) => {
    setActionLoading(true);
    try {
      await addTask(data);
      setCreateModal(false);
      showToast('Task created successfully!');
      loadTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create task', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = async (data) => {
    setActionLoading(true);
    try {
      await editTask(editModal._id, data);
      setEditModal(null);
      showToast('Task updated successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update task', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await removeTask(deleteModal._id);
      setDeleteModal(null);
      showToast('Task deleted successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete task', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const priorityLabel = { High: '🔴 High', Medium: '🟡 Medium', Low: '🟢 Low' };

  return (
    <DashboardLayout>
      <div className="tasks-page">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">
            <span className="page-title-icon" aria-hidden="true">{isAdmin ? '📋' : '✅'}</span>{' '}
            {isAdmin ? 'All Tasks' : 'My Tasks'}
          </h1>
          <div className="tasks-header-actions">
            <button className="btn btn-primary" onClick={() => setCreateModal(true)}>
              + New Task
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-bar" style={{ marginBottom: '20px' }}>
          <div className="search-bar" style={{ flex: '1', minWidth: '200px', maxWidth: '300px' }}>
            <span className="search-bar-icon">🔍</span>
            <input
              type="text"
              className="form-input"
              placeholder="Search tasks..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>

          <select
            className="form-input form-select"
            style={{ width: '140px' }}
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="InProgress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            className="form-input form-select"
            style={{ width: '140px' }}
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
          >
            <option value="">All Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Toast */}
        {toast && (
          <div className={`alert alert-${toast.type === 'error' ? 'error' : 'success'}`} style={{ marginBottom: '16px' }}>
            {toast.type === 'error' ? '⚠' : '✅'} {toast.msg}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: '16px' }}>⚠ {error}</div>
        )}

        {/* Content */}
        {loading ? (
          <div className="tasks-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '160px' }} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <div className="empty-state-title">No tasks found</div>
            <div className="empty-state-description">
              {filters.search || filters.status || filters.priority
                ? 'Try adjusting your filters'
                : 'Create your first task to get started'}
            </div>
            <button className="btn btn-primary" onClick={() => setCreateModal(true)}>
              + Create Task
            </button>
          </div>
        ) : (
          <>
            <div className="tasks-grid">
              {tasks.map((task) => (
                <div key={task._id} className={`task-card priority-${task.priority}`}>
                  <div className="task-card-header">
                    <span className="task-card-title">{task.title}</span>
                    <div className="task-card-actions">
                      <button
                        className="btn btn-secondary btn-sm btn-icon"
                        onClick={() => setEditModal(task)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-sm btn-icon"
                        onClick={() => setDeleteModal(task)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {task.description && (
                    <p className="task-card-description">{truncate(task.description, 80)}</p>
                  )}

                  <div className="task-card-footer">
                    <div className="task-card-meta">
                      <span className={getStatusBadgeClass(task.status)}>{task.status}</span>
                      <span className={`badge ${task.priority === 'High' ? 'badge-danger' : task.priority === 'Medium' ? 'badge-warning' : 'badge-success'}`}>
                        {priorityLabel[task.priority]}
                      </span>
                    </div>
                    <div>
                      <div className="task-owner">📅 {formatDate(task.createdAt)}</div>
                      {isAdmin && task.createdBy && (
                        <div className="task-owner">👤 {task.createdBy.name}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              pagination={pagination}
              onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
            />
          </>
        )}

        {/* Modals */}
        <TaskFormModal
          isOpen={createModal}
          onClose={() => setCreateModal(false)}
          onSubmit={handleCreate}
          loading={actionLoading}
        />

        <TaskFormModal
          isOpen={!!editModal}
          onClose={() => setEditModal(null)}
          onSubmit={handleEdit}
          initialData={editModal}
          loading={actionLoading}
        />

        <ConfirmModal
          isOpen={!!deleteModal}
          title="Delete Task"
          message={`Are you sure you want to delete "${deleteModal?.title}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteModal(null)}
          confirmText="Delete Task"
          confirmVariant="danger"
          loading={actionLoading}
        />
      </div>
    </DashboardLayout>
  );
};

export default TasksPage;
