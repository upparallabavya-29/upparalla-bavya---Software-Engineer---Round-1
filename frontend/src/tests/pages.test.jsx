import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock admin context
vi.mock('../../context/AdminContext', () => ({
  useAdmin: () => ({
    analytics: {
      users: { total: 10, active: 8, inactive: 2 },
      tasks: { total: 25, pending: 10, inProgress: 8, completed: 7, byPriority: { high: 5, medium: 12, low: 8 } },
      recentActivity: [],
      userGrowth: [],
    },
    fetchAnalytics: vi.fn(),
    loading: false,
    error: null,
  }),
}));

// Mock task context
vi.mock('../../context/TaskContext', () => ({
  useTask: () => ({
    tasks: [
      { _id: '1', title: 'Test Task', status: 'Pending', priority: 'High', createdAt: new Date().toISOString(), createdBy: { name: 'John', email: 'john@test.com' } },
    ],
    pagination: { total: 1, page: 1, limit: 10, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    loading: false,
    error: null,
    fetchTasks: vi.fn(),
    addTask: vi.fn(),
    editTask: vi.fn(),
    removeTask: vi.fn(),
  }),
}));

// Mock auth context
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Admin User', email: 'admin@test.com', role: 'Admin', status: 'Active' },
    isAdmin: true,
    isAuthenticated: true,
    loading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => vi.fn(), useLocation: () => ({ pathname: '/tasks' }) };
});

import TasksPage from '../../pages/tasks/TasksPage';
import AnalyticsPage from '../../pages/admin/Analytics/AnalyticsPage';

const renderWithRouter = (component, route = '/') =>
  render(<MemoryRouter initialEntries={[route]}>{component}</MemoryRouter>);

describe('TasksPage', () => {
  it('renders tasks page with title', () => {
    renderWithRouter(<TasksPage />);
    expect(screen.getByText(/All Tasks|My Tasks/i)).toBeInTheDocument();
  });

  it('renders New Task button', () => {
    renderWithRouter(<TasksPage />);
    expect(screen.getByText(/New Task/i)).toBeInTheDocument();
  });

  it('renders task card with title', () => {
    renderWithRouter(<TasksPage />);
    expect(screen.getByText('Test Task')).toBeInTheDocument();
  });
});

describe('AnalyticsPage', () => {
  it('renders analytics dashboard title', () => {
    renderWithRouter(<AnalyticsPage />);
    expect(screen.getByText(/Analytics Dashboard/i)).toBeInTheDocument();
  });

  it('renders user stats', () => {
    renderWithRouter(<AnalyticsPage />);
    expect(screen.getByText(/Total Users/i)).toBeInTheDocument();
    expect(screen.getByText(/Active Users/i)).toBeInTheDocument();
  });

  it('renders task stats', () => {
    renderWithRouter(<AnalyticsPage />);
    expect(screen.getByText(/Total Tasks/i)).toBeInTheDocument();
    expect(screen.getByText(/Completed/i)).toBeInTheDocument();
  });
});

describe('Role-Based Rendering', () => {
  it('shows admin navigation when role is Admin', () => {
    renderWithRouter(<TasksPage />);
    // Admin sees all tasks label
    expect(screen.getByText(/All Tasks/i)).toBeInTheDocument();
  });
});
