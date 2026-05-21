import { createContext, useContext, useState, useCallback } from 'react';
import {
  getAdminUsers,
  deleteAdminUser,
  updateUserStatus,
  getAdminTasks,
  deleteAdminTask,
  getActivityLogs,
  getAnalytics,
} from '../api/adminApi';

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [userPagination, setUserPagination] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [taskPagination, setTaskPagination] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [logPagination, setLogPagination] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminUsers(params);
      setUsers(res.data.data);
      setUserPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, []);

  const removeUser = async (id, deleteTasks = false) => {
    await deleteAdminUser(id, { deleteTasks });
    setUsers((prev) => prev.filter((u) => u._id !== id));
  };

  const changeUserStatus = async (id, status) => {
    const res = await updateUserStatus(id, status);
    setUsers((prev) =>
      prev.map((u) => (u._id === id ? { ...u, status } : u))
    );
    return res.data.data.user;
  };

  const fetchAdminTasks = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminTasks(params);
      setTasks(res.data.data);
      setTaskPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const removeAdminTask = async (id) => {
    await deleteAdminTask(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  const fetchActivityLogs = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getActivityLogs(params);
      setActivityLogs(res.data.data);
      setLogPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch activity logs');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAnalytics();
      setAnalytics(res.data.data.analytics);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AdminContext.Provider
      value={{
        users, userPagination, fetchUsers, removeUser, changeUserStatus,
        tasks, taskPagination, fetchAdminTasks, removeAdminTask,
        activityLogs, logPagination, fetchActivityLogs,
        analytics, fetchAnalytics,
        loading, error, setError,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within AdminProvider');
  return context;
};
