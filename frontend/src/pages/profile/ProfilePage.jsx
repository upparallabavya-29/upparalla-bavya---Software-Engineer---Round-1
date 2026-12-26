import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile } from '../../api/authApi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { formatDate, formatDateTime } from '../../utils/helpers';
import './Profile.css';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    if (!name.trim() || name.trim().length < 2) {
      showToast('Name must be at least 2 characters', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await updateProfile({ name: name.trim() });
      setUser(res.data.data.user);
      setEditing(false);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title"><span className="page-title-icon" aria-hidden="true">👤</span> My Profile</h1>
      </div>

      {toast && (
        <div className={`alert alert-${toast.type === 'error' ? 'error' : 'success'}`} style={{ marginBottom: '16px' }}>
          {toast.type === 'error' ? '⚠' : '✅'} {toast.msg}
        </div>
      )}

      <div className="profile-grid">
        {/* Profile Card */}
        <div className="card profile-card">
          <div className="profile-avatar-large">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-email">{user?.email}</div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'center' }}>
            <span className={`badge ${user?.role === 'Admin' ? 'badge-primary' : 'badge-secondary'}`}>
              {user?.role}
            </span>
            <span className={`badge ${user?.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>
              {user?.status}
            </span>
          </div>
        </div>

        {/* Details Card */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Account Details</h3>
            {!editing && (
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                ✏️ Edit
              </button>
            )}
          </div>

          <div className="profile-fields">
            <div className="profile-field">
              <label className="form-label">Full Name</label>
              {editing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input"
                  autoFocus
                />
              ) : (
                <div className="profile-value">{user?.name}</div>
              )}
            </div>

            <div className="profile-field">
              <label className="form-label">Email Address</label>
              <div className="profile-value">{user?.email}</div>
            </div>

            <div className="profile-field">
              <label className="form-label">Role</label>
              <div className="profile-value">{user?.role}</div>
            </div>

            <div className="profile-field">
              <label className="form-label">Account Status</label>
              <div className="profile-value">{user?.status}</div>
            </div>

            <div className="profile-field">
              <label className="form-label">Member Since</label>
              <div className="profile-value">{formatDate(user?.createdAt)}</div>
            </div>

            <div className="profile-field">
              <label className="form-label">Last Login</label>
              <div className="profile-value">{formatDateTime(user?.lastLogin)}</div>
            </div>
          </div>

          {editing && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button className="btn btn-secondary" onClick={() => { setEditing(false); setName(user?.name); }}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
                {loading && <span className="spinner"></span>}
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
