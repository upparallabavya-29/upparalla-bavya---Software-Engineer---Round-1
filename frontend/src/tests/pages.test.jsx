import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock admin context
vi.mock('../context/AdminContext', () => ({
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
vi.mock('../context/TaskContext', () => ({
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
vi.mock('../context/AuthContext', () => ({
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

import { ThemeProvider } from '../context/ThemeContext';
import TasksPage from '../pages/tasks/TasksPage';
import AnalyticsPage from '../pages/admin/Analytics/AnalyticsPage';

const renderWithRouter = (component, route = '/') =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[route]}>{component}</MemoryRouter>
    </ThemeProvider>
  );

describe('TasksPage', () => {
  it('renders tasks page with title', () => {
    renderWithRouter(<TasksPage />);
    expect(screen.getAllByText(/All Tasks|My Tasks/i)[0]).toBeInTheDocument();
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
    expect(screen.getAllByText(/Total Users/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Active Users/i)[0]).toBeInTheDocument();
  });

  it('renders task stats', () => {
    renderWithRouter(<AnalyticsPage />);
    expect(screen.getAllByText(/Total Tasks/i)[0]).toBeInTheDocument();
    expect(screen.getAllByText(/Completed/i)[0]).toBeInTheDocument();
  });
});

describe('Role-Based Rendering', () => {
  it('shows admin navigation when role is Admin', () => {
    renderWithRouter(<TasksPage />);
    // Admin sees all tasks label
    expect(screen.getAllByText(/All Tasks/i)[0]).toBeInTheDocument();
  });
});
