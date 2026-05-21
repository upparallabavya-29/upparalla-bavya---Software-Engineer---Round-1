export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Completed': return 'badge badge-success';
    case 'InProgress': return 'badge badge-info';
    case 'Pending': return 'badge badge-warning';
    case 'Active': return 'badge badge-success';
    case 'Inactive': return 'badge badge-danger';
    case 'Admin': return 'badge badge-primary';
    case 'User': return 'badge badge-secondary';
    default: return 'badge badge-secondary';
  }
};

export const getPriorityClass = (priority) => {
  switch (priority) {
    case 'High': return 'priority-high';
    case 'Medium': return 'priority-medium';
    case 'Low': return 'priority-low';
    default: return '';
  }
};

export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getActionIcon = (action) => {
  const icons = {
    LOGIN: '🔐',
    REGISTER: '📝',
    TASK_CREATED: '✅',
    TASK_UPDATED: '✏️',
    TASK_DELETED: '🗑️',
    USER_DELETED: '👤❌',
    STATUS_CHANGED: '🔄',
  };
  return icons[action] || '📌';
};

export const truncate = (str, n = 50) => {
  if (!str) return '';
  return str.length > n ? str.slice(0, n) + '...' : str;
};
