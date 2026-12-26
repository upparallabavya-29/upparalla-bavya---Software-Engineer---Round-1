# Task Manager RBAC — Production Grade

> **Assignment:** upparalla bavya — Software Engineer — Round 1  
> **Branch:** `feature/role-based-admin-activity-system`

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express, MongoDB (Mongoose) |
| Frontend | React 19, Vite, Tailwind CSS v4 |
| Auth | JWT + bcryptjs |
| Charts | Recharts |
| HTTP | Axios |
| Testing | Jest + Supertest (BE) · Vitest + Testing Library (FE) |
| Logging | Winston + Morgan |
| Security | Helmet, CORS, express-rate-limit, express-validator |

---

## 📁 Project Structure

```
assign/
├── backend/
│   ├── config/         # DB + env
│   ├── middleware/     # auth, admin, error, validate
│   ├── models/         # User, Task, ActivityLog
│   ├── routes/         # authRoutes, taskRoutes, adminRoutes, userRoutes, activityRoutes
│   ├── utils/          # jwt, logger, response, pagination
│   ├── validations/    # authValidation, taskValidation
│   ├── seeds/          # seed.js
│   ├── tests/          # auth.test.js, tasks.test.js
│   ├── app.js
│   └── server.js
│
└── frontend/
    └── src/
        ├── api/            # authApi, taskApi, adminApi + axiosInstance
        ├── components/
        │   ├── layout/     # Sidebar, DashboardLayout
        │   ├── modals/     # ConfirmModal, TaskFormModal
        │   └── common/     # Pagination
        ├── context/        # AuthContext, TaskContext, AdminContext
        ├── pages/
        │   ├── auth/       # LoginPage, RegisterPage
        │   ├── tasks/      # TasksPage
        │   ├── profile/    # ProfilePage
        │   └── admin/
        │       ├── Analytics/
        │       ├── UserManagement/
        │       ├── TaskMonitoring/
        │       └── ActivityLogs/
        ├── routes/         # ProtectedRoute, AdminRoute
        ├── styles/         # global.css
        ├── utils/          # helpers.js
        └── tests/          # auth.test.jsx
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 20.19+ or 22.12+
- MongoDB running locally or MongoDB Atlas URI

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env    # Fill in your values
npm run dev             # Starts on http://localhost:5000
```

### 2. Seed Database
Set `ADMIN_PASSWORD` and `DEMO_USER_PASSWORD` in `backend/.env` first (12+ characters each).

> ⚠️ Seeding **deletes all existing users, tasks and logs**. Use it only on a new or test database.

```bash
cd backend
npm run seed
```

**Demo Accounts:**
| Role | Email | Password |
|------|-------|----------|
| Admin | `ADMIN_EMAIL` (default admin@taskmanager.com) | your `ADMIN_PASSWORD` |
| User | john@example.com | your `DEMO_USER_PASSWORD` |
| User | jane@example.com | your `DEMO_USER_PASSWORD` |
| Inactive | inactive@example.com | cannot log in |

To change the password of an existing admin, set the new `ADMIN_PASSWORD` and run `npm run set-admin-password`. No other data changes.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev             # Starts on http://localhost:5173
```

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Private |

### Tasks
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/tasks | Private (own/all) |
| POST | /api/tasks | Private |
| GET | /api/tasks/:id | Private |
| PATCH | /api/tasks/:id | Private (own/admin) |
| DELETE | /api/tasks/:id | Private (own/admin) |

### Admin
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/admin/users | Admin |
| DELETE | /api/admin/users/:id | Admin |
| PATCH | /api/admin/users/:id/status | Admin |
| GET | /api/admin/tasks | Admin |
| DELETE | /api/admin/tasks/:id | Admin |
| GET | /api/admin/activity | Admin |
| GET | /api/admin/analytics | Admin |

---

## 🔒 RBAC Roles

Every sign-up creates a normal user. The admin account comes only from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

| Feature | User | Admin |
|---------|------|-------|
| View own tasks | ✅ | ✅ |
| Create tasks | ✅ | ✅ |
| Update own tasks | ✅ | ✅ |
| Delete own tasks | ✅ | ✅ |
| View others' tasks | ❌ | ✅ |
| Delete any task | ❌ | ✅ |
| View all users | ❌ | ✅ |
| Delete users | ❌ | ✅ |
| Change user status | ❌ | ✅ |
| View activity logs | ❌ | ✅ |
| View analytics | ❌ | ✅ |

---

## 🧪 Running Tests

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

---

## 🌿 Git Workflow

```bash
# Branch created
git checkout -b feature/role-based-admin-activity-system

# Incremental commits
git add .
git commit -m "feat: initial backend structure with RBAC models"
git commit -m "feat: auth routes with JWT and activity logging"
git commit -m "feat: admin routes with pagination and analytics"
git commit -m "feat: React frontend with dark-mode UI and role-based routing"
git commit -m "test: backend integration tests with in-memory MongoDB"
git commit -m "docs: README, seed data, .env.example"

# Push
git push origin feature/role-based-admin-activity-system
```

---

## 🏭 Production Deployment

### Environment Variables (Backend)
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=<strong-random-secret-min-32-chars>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend-domain.com
```

### Docker (optional)
```bash
docker build -t task-manager-backend ./backend
docker run -p 5000:5000 --env-file backend/.env task-manager-backend
```

### PM2 (recommended for VPS)
```bash
cd backend
npm install -g pm2
pm2 start server.js --name task-manager-api
pm2 save
pm2 startup
```

---

## ⚠️ Edge Cases Handled

- Duplicate email registration → 409 Conflict
- Invalid MongoDB ObjectId → 400 Bad Request
- JWT expired → 401 with clear message
- JWT invalid → 401 with clear message
- Deleted user token access → 401
- Inactive user login → 403 Forbidden
- Admin self-deletion → 400 Bad Request
- Rate limiting on auth → 429 Too Many Requests
- Unauthorized task access → 403 Forbidden
- Missing required fields → 422 Validation Error
- Pagination overflow → Returns empty results gracefully

---

## 📊 Activity Tracked

| Event | Trigger |
|-------|---------|
| LOGIN | User login |
| REGISTER | New user registration |
| TASK_CREATED | Task created |
| TASK_UPDATED | Task updated |
| TASK_DELETED | Task deleted |
| USER_DELETED | Admin deletes user |
| STATUS_CHANGED | Admin changes user status |
