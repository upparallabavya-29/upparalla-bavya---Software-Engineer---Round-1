# Project Folder Tree
## Task Manager RBAC — Complete Structure

```
assign/
├── .git/
├── .gitignore
├── README.md
│
├── docs/
│   ├── postman_collection.json        # Postman API collection
│   ├── PR_SUMMARY.md                  # Pull Request summary
│   ├── EDGE_CASE_VALIDATION_REPORT.md # 52 edge cases documented
│   ├── TESTING_REPORT.md              # All 43 test results
│   ├── FOLDER_TREE.md                 # This file
│   └── DEPLOYMENT.md                  # Production deployment guide
│
├── backend/
│   ├── .env                           # Environment variables (git-ignored)
│   ├── .env.example                   # Template for env vars
│   ├── package.json                   # Dependencies + scripts
│   ├── app.js                         # Express app (middleware, routes)
│   ├── server.js                      # Entry point (DB connect + listen)
│   │
│   ├── config/
│   │   ├── db.js                      # MongoDB connection with events
│   │   └── env.js                     # Env var loader + validator
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js          # protectRoute — JWT verify + user load
│   │   ├── adminMiddleware.js         # adminOnly — role check
│   │   ├── errorMiddleware.js         # Global error handler + 404
│   │   └── validateMiddleware.js      # express-validator result handler
│   │
│   ├── models/
│   │   ├── User.js                    # User schema (name, email, password, role, status)
│   │   ├── Task.js                    # Task schema (title, status, priority, createdBy)
│   │   └── ActivityLog.js             # ActivityLog schema + createLog() static
│   │
│   ├── routes/
│   │   ├── authRoutes.js              # POST /register, POST /login, GET /me
│   │   ├── taskRoutes.js              # CRUD /tasks (user-scoped + admin-aware)
│   │   ├── adminRoutes.js             # /admin/* — users, tasks, activity, analytics
│   │   ├── userRoutes.js              # GET/PATCH /users/profile
│   │   └── activityRoutes.js          # GET /activity/my
│   │
│   ├── utils/
│   │   ├── jwt.js                     # generateToken() + verifyToken()
│   │   ├── logger.js                  # Winston logger (console + file)
│   │   ├── response.js                # sendSuccess/Error/Created/Paginated()
│   │   └── pagination.js              # getPagination() + buildPaginationMeta() + buildSortOptions()
│   │
│   ├── validations/
│   │   ├── authValidation.js          # registerValidation + loginValidation rules
│   │   └── taskValidation.js          # createTaskValidation + updateTaskValidation rules
│   │
│   ├── seeds/
│   │   └── seed.js                    # DB seeder (admin + users + tasks + logs)
│   │
│   ├── tests/
│   │   ├── auth.test.js               # 14 auth integration tests
│   │   ├── tasks.test.js              # 20 task + admin integration tests
│   │   └── helpers/
│   │       └── testDB.js              # mongodb-memory-server helpers
│   │
│   └── logs/                          # Winston log files (git-ignored)
│       ├── combined.log
│       ├── error.log
│       ├── exceptions.log
│       └── rejections.log
│
└── frontend/
    ├── index.html                     # HTML entry with SEO meta tags
    ├── vite.config.js                 # Vite + Tailwind plugin + proxy + vitest
    ├── package.json                   # Dependencies + scripts
    ├── eslint.config.js
    │
    └── src/
        ├── main.jsx                   # React entry point
        ├── App.jsx                    # Router + all context providers
        ├── App.css                    # Minimal root styles
        ├── index.css                  # Imports global.css
        │
        ├── styles/
        │   └── global.css             # Full design system (tokens, buttons, forms, tables, etc.)
        │
        ├── api/
        │   ├── axiosInstance.js       # Axios base with auth interceptor + auto-logout
        │   ├── authApi.js             # register, login, getMe, updateProfile
        │   ├── taskApi.js             # getTasks, createTask, updateTask, deleteTask
        │   └── adminApi.js            # admin user/task/activity/analytics API calls
        │
        ├── context/
        │   ├── AuthContext.jsx        # user, token, role, login, register, logout
        │   ├── TaskContext.jsx        # tasks, pagination, CRUD operations
        │   └── AdminContext.jsx       # users, tasks, logs, analytics + fetch functions
        │
        ├── routes/
        │   ├── ProtectedRoute.jsx     # Redirects unauthenticated → /login
        │   └── AdminRoute.jsx         # Redirects non-admins → /403
        │
        ├── hooks/
        │   ├── useDebounce.js         # Debounce search input
        │   ├── useLocalStorage.js     # Persist state in localStorage
        │   └── useFetch.js            # Generic fetch with loading/error state
        │
        ├── utils/
        │   ├── helpers.js             # getStatusBadgeClass, formatDate, getActionIcon, truncate
        │   └── constants.js           # ROLES, TASK_STATUS, TASK_PRIORITY, ACTIVITY_ACTIONS
        │
        ├── components/
        │   ├── layout/
        │   │   ├── Sidebar.jsx        # Role-based nav links + user footer
        │   │   ├── Sidebar.css
        │   │   ├── DashboardLayout.jsx # Sidebar + topbar + main content wrapper
        │   │   └── DashboardLayout.css
        │   │
        │   ├── modals/
        │   │   ├── ConfirmModal.jsx   # Generic confirmation dialog
        │   │   ├── TaskFormModal.jsx  # Create/edit task form modal
        │   │   └── Modal.css
        │   │
        │   └── common/
        │       ├── Pagination.jsx     # Smart paginator with ellipsis
        │       └── Pagination.css
        │
        ├── pages/
        │   ├── ErrorPages.jsx         # ForbiddenPage (403) + NotFoundPage (404)
        │   ├── NotFound.css
        │   │
        │   ├── auth/
        │   │   ├── LoginPage.jsx      # Login form with demo credentials
        │   │   ├── RegisterPage.jsx   # Registration form
        │   │   └── Auth.css
        │   │
        │   ├── tasks/
        │   │   ├── TasksPage.jsx      # Card grid + filters + create/edit/delete modals
        │   │   └── Tasks.css
        │   │
        │   ├── profile/
        │   │   ├── ProfilePage.jsx    # View/edit own profile
        │   │   └── Profile.css
        │   │
        │   └── admin/
        │       ├── Analytics/
        │       │   ├── AnalyticsPage.jsx  # Stat cards + Recharts charts
        │       │   └── Analytics.css
        │       ├── UserManagement/
        │       │   ├── UserManagementPage.jsx  # User table + status toggle + delete
        │       │   └── UserManagement.css
        │       ├── TaskMonitoring/
        │       │   └── TaskMonitoringPage.jsx   # All-tasks table with filters
        │       └── ActivityLogs/
        │           └── ActivityLogsPage.jsx     # Paginated log viewer
        │
        ├── tests/
        │   ├── setup.js               # @testing-library/jest-dom setup
        │   ├── auth.test.jsx          # Login/Register form + middleware tests
        │   └── pages.test.jsx         # TasksPage + AnalyticsPage tests
        │
        └── assets/
            └── react.svg
```

---

## Key Counts

| Category | Count |
|----------|-------|
| Backend route files | 5 |
| Backend model files | 3 |
| Backend middleware files | 4 |
| Backend utility files | 4 |
| Backend test files | 2 |
| Frontend page files | 9 |
| Frontend component files | 8 |
| Frontend context files | 3 |
| Frontend hook files | 3 |
| CSS files (external) | 9 |
| **Total source files** | **~77** |
