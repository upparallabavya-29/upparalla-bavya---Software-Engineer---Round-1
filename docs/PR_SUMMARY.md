## Pull Request: feature/role-based-admin-activity-system → main

---

### 📋 PR Summary

**Title:** feat: production-grade RBAC task management system with admin dashboard, activity tracking & analytics

**Author:** upparalla bavya  
**Branch:** `feature/role-based-admin-activity-system` → `main`  
**Commits:** 5 commits | 77 files changed | 17,800+ insertions

---

### 🎯 What This PR Implements

This PR delivers a complete production-grade enhancement to the existing task management system:

#### 🔐 Role-Based Access Control (RBAC)
- Two roles: **Admin** and **User** with strictly enforced permissions
- JWT-based authentication with 7-day expiry
- `protectRoute` middleware validates every protected endpoint
- `adminOnly` middleware guards all admin routes
- Inactive users are blocked at login with a clear 403 response

#### 👤 User Features
- Register / Login with JWT token issuance
- View, create, update, delete **own tasks only**
- Profile page with editable name field
- Cannot access any admin routes (returns 403)

#### 👑 Admin Features
- View and manage all users (search, filter, paginate, sort)
- Delete users (optionally cascade-delete their tasks)
- Toggle user Active/Inactive status
- View and delete any task system-wide
- Full activity log viewer with action + user search
- Analytics dashboard with real-time MongoDB aggregations

#### 📊 Admin Dashboard Pages
1. **Analytics** — stat cards + Recharts bar/pie charts (task status, priority, user growth)
2. **User Management** — sortable/filterable table with status toggle and delete confirmation
3. **Task Monitoring** — all tasks across all users with filters
4. **Activity Logs** — paginated log viewer with action-type filter

#### 📜 Activity Tracking
Auto-logged on every significant action:
`LOGIN` | `REGISTER` | `TASK_CREATED` | `TASK_UPDATED` | `TASK_DELETED` | `USER_DELETED` | `STATUS_CHANGED`

#### 🛡️ Security
- `helmet` — secure HTTP headers
- `express-rate-limit` — 100 req/15min global; 20 req/15min on auth routes
- `bcryptjs` (12 salt rounds) — password hashing
- `express-validator` — input sanitization & validation
- `cors` — configured for specific frontend origins
- `compression` — gzip response compression
- `morgan` + `winston` — HTTP + application logging

---

### 🏗️ Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| No controllers folder | Business logic co-located in route files as per spec; improves readability for small modules |
| Feature-based frontend | Each page/feature owns its `.jsx` + `.css`; no inline styles anywhere |
| Context API (not Redux) | Sufficient for this scale; avoids over-engineering |
| MongoDB aggregations in admin analytics route | Single query with `Promise.all` for performance |
| ActivityLog.createLog() static helper | Non-blocking, never crashes app if log fails |
| Lean queries (`.lean()`) | Faster reads by returning plain JS objects instead of Mongoose docs |
| Compound indexes | `createdBy + status` on Tasks for efficient user-scoped queries |

---

### 🧪 Tests Added

**Backend (Jest + Supertest + mongodb-memory-server)**
- `auth.test.js` — 12 test cases covering register, login, validation, edge cases
- `tasks.test.js` — 18 test cases covering CRUD, ownership enforcement, admin access, activity logging

**Frontend (Vitest + Testing Library)**
- `auth.test.jsx` — Login/Register form validation, protected route redirect
- `pages.test.jsx` — TasksPage render, AnalyticsPage render, role-based UI

---

### 📁 Files Changed

**New Files (Backend):**
```
backend/config/db.js, env.js
backend/middleware/authMiddleware.js, adminMiddleware.js, errorMiddleware.js, validateMiddleware.js
backend/models/User.js, Task.js, ActivityLog.js
backend/routes/authRoutes.js, taskRoutes.js, adminRoutes.js, userRoutes.js, activityRoutes.js
backend/utils/jwt.js, logger.js, response.js, pagination.js
backend/validations/authValidation.js, taskValidation.js
backend/app.js, server.js, seeds/seed.js
backend/tests/auth.test.js, tasks.test.js, helpers/testDB.js
```

**New Files (Frontend):**
```
frontend/src/api/authApi.js, taskApi.js, adminApi.js, axiosInstance.js
frontend/src/context/AuthContext.jsx, TaskContext.jsx, AdminContext.jsx
frontend/src/components/layout/Sidebar.jsx/.css, DashboardLayout.jsx/.css
frontend/src/components/modals/ConfirmModal.jsx, TaskFormModal.jsx, Modal.css
frontend/src/components/common/Pagination.jsx/.css
frontend/src/pages/auth/LoginPage.jsx, RegisterPage.jsx, Auth.css
frontend/src/pages/tasks/TasksPage.jsx, Tasks.css
frontend/src/pages/profile/ProfilePage.jsx, Profile.css
frontend/src/pages/admin/Analytics/AnalyticsPage.jsx/.css
frontend/src/pages/admin/UserManagement/UserManagementPage.jsx/.css
frontend/src/pages/admin/TaskMonitoring/TaskMonitoringPage.jsx
frontend/src/pages/admin/ActivityLogs/ActivityLogsPage.jsx
frontend/src/routes/ProtectedRoute.jsx, AdminRoute.jsx
frontend/src/hooks/useDebounce.js, useLocalStorage.js, useFetch.js
frontend/src/utils/helpers.js, constants.js
frontend/src/styles/global.css
frontend/src/tests/auth.test.jsx, pages.test.jsx
```

---

### ✅ Checklist

- [x] No TypeScript used
- [x] No controllers folder
- [x] Business logic in route files
- [x] Tailwind CSS configured via `@tailwindcss/vite`
- [x] External CSS files only — no inline styles in components
- [x] Feature-based frontend architecture
- [x] JWT auth with expiry + refresh handling
- [x] Role middleware (`protectRoute`, `adminOnly`)
- [x] Activity logging on all significant actions
- [x] Admin dashboard with 4 pages
- [x] Analytics with Recharts charts
- [x] Pagination helper (reusable)
- [x] Response wrapper (reusable)
- [x] Global error middleware
- [x] Mongoose indexes for performance
- [x] Lean queries
- [x] Seed data
- [x] README
- [x] API docs (README + Postman collection)
- [x] Edge case handling
- [x] Backend + Frontend tests
- [x] Production-ready security headers
- [x] Responsive UI (mobile/tablet/desktop)

---

### 🔗 Related

- **Repository:** https://github.com/upparallabavya-29/upparalla-bavya---Software-Engineer---Round-1
- **Postman Collection:** `docs/postman_collection.json`
