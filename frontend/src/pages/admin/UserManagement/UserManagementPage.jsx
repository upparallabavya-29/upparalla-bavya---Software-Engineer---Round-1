import { useEffect, useState, useCallback } from 'react';
import { useAdmin } from '../../../context/AdminContext';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import ConfirmModal from '../../../components/modals/ConfirmModal';
import Pagination from '../../../components/common/Pagination';
import { getStatusBadgeClass, formatDate } from '../../../utils/helpers';
import './UserManagement.css';

const UserManagementPage = () => {
  const { users, userPagination, fetchUsers, removeUser, changeUserStatus, loading } = useAdmin();
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: '', role: '', status: '' });
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleteTasks, setDeleteTasks] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadUsers = useCallback(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.role) params.role = filters.role;
    if (filters.status) params.status = filters.status;
    params.page = filters.page;
    params.limit = filters.limit;
    fetchUsers(params);
  }, [filters, fetchUsers]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleStatusToggle = async (user) => {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await changeUserStatus(user._id, newStatus);
      showToast(`User ${newStatus === 'Active' ? 'activated' : 'deactivated'} successfully`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    setActionLoading(true);
    try {
      await removeUser(deleteModal._id, deleteTasks);
      setDeleteModal(null);
      setDeleteTasks(false);
      showToast('User deleted successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title"><span className="page-title-icon" aria-hidden="true">👥</span> User Management</h1>
        <div className="badge badge-primary">{userPagination?.total || 0} users</div>
      </div>

      {/* Filters */}
      <div className="filters-bar" style={{ marginBottom: '20px' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: '200px', maxWidth: '300px' }}>
          <span className="search-bar-icon">🔍</span>
          <input
            type="text"
            className="form-input"
            placeholder="Search users..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
        <select className="form-input form-select" style={{ width: '130px' }} value={filters.role} onChange={(e) => handleFilterChange('role', e.target.value)}>
          <option value="">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="User">User</option>
        </select>
        <select className="form-input form-select" style={{ width: '140px' }} value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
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
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <div className="empty-state-title">No users found</div>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                        <div>
                          <div className="user-name">{user.name}</div>
                          <div className="user-email">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={getStatusBadgeClass(user.role)}>{user.role}</span></td>
                    <td><span className={getStatusBadgeClass(user.status)}>{user.status}</span></td>
                    <td>{formatDate(user.lastLogin)}</td>
                    <td>{formatDate(user.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          className={`btn btn-sm ${user.status === 'Active' ? 'btn-secondary' : 'btn-success'}`}
                          onClick={() => handleStatusToggle(user)}
                          title={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                        >
                          {user.status === 'Active' ? '⛔' : '✅'}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteModal(user)}
                          title="Delete user"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        pagination={userPagination}
        onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
      />

      {/* Delete Confirm Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Delete User</h3>
              <button className="modal-close" onClick={() => setDeleteModal(null)}>✕</button>
            </div>
            <p className="modal-message">
              Are you sure you want to delete <strong>{deleteModal.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ marginTop: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={deleteTasks}
                  onChange={(e) => setDeleteTasks(e.target.checked)}
                />
                Also delete all tasks created by this user
              </label>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={actionLoading}>
                {actionLoading && <span className="spinner"></span>}
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default UserManagementPage;
