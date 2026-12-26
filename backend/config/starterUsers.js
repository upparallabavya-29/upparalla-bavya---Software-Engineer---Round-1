const User = require('../models/User');

const MIN_PASSWORD_LENGTH = 12;

// Starter passwords come only from the environment, so none are published with the code
const readPassword = (name) => {
  const value = process.env[name];
  if (!value) return null;
  if (value.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`${name} must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }
  return value;
};

const getAdminEmail = () => (process.env.ADMIN_EMAIL || 'admin@taskmanager.com').trim().toLowerCase();

// Returns only the accounts whose password has been configured
const getStarterUsers = () => {
  const adminPassword = readPassword('ADMIN_PASSWORD');
  const demoPassword = readPassword('DEMO_USER_PASSWORD');
  const users = [];

  if (adminPassword) {
    users.push({ name: 'Admin User', email: getAdminEmail(), password: adminPassword, role: 'Admin', status: 'Active' });
  }
  if (demoPassword) {
    users.push(
      { name: 'John Doe', email: 'john@example.com', password: demoPassword, role: 'User', status: 'Active' },
      { name: 'Jane Smith', email: 'jane@example.com', password: demoPassword, role: 'User', status: 'Active' },
      { name: 'Inactive User', email: 'inactive@example.com', password: demoPassword, role: 'User', status: 'Inactive' }
    );
  }
  return users;
};

// Adds the starter accounts to an empty database and returns how many were created
const createStarterUsersIfEmpty = async () => {
  if ((await User.countDocuments()) > 0) return 0;
  const users = getStarterUsers();
  if (users.length > 0) await User.create(users);
  return users.length;
};

module.exports = { MIN_PASSWORD_LENGTH, readPassword, getAdminEmail, getStarterUsers, createStarterUsersIfEmpty };
