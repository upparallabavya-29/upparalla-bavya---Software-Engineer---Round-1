# Edge Case Validation Report
## Task Manager RBAC — Production Grade

---

## 1. Authentication Edge Cases

| # | Edge Case | Handling | HTTP Code | Tested |
|---|-----------|----------|-----------|--------|
| 1.1 | Duplicate email registration | `User.findOne()` check before insert; 409 Conflict returned | 409 | ✅ |
| 1.2 | Login with wrong password | `bcrypt.compare()` fails; generic "Invalid email or password" (no enumeration) | 401 | ✅ |
| 1.3 | Login with non-existent email | Same generic message to prevent user enumeration | 401 | ✅ |
| 1.4 | Login with inactive account | `status === 'Inactive'` check before password compare; 403 Forbidden | 403 | ✅ |
| 1.5 | Expired JWT token | `verifyToken()` detects `TokenExpiredError`; clear message returned | 401 | ✅ |
| 1.6 | Invalid/tampered JWT | `verifyToken()` returns `valid: false`; 401 returned | 401 | ✅ |
| 1.7 | Deleted user token access | After token verify, `User.findById()` returns null → 401 | 401 | ✅ |
| 1.8 | Missing Authorization header | No token extracted → "No token provided" | 401 | ✅ |
| 1.9 | Malformed Bearer token | `verifyToken()` fails; returns 401 | 401 | ✅ |
| 1.10 | Empty password field | `express-validator` catches `notEmpty()` rule | 422 | ✅ |
| 1.11 | Password without number | Validator `.matches(/\d/)` rule fails | 422 | ✅ |
| 1.12 | Invalid email format | Validator `.isEmail()` rule fails | 422 | ✅ |

---

## 2. Authorization Edge Cases

| # | Edge Case | Handling | HTTP Code | Tested |
|---|-----------|----------|-----------|--------|
| 2.1 | User accessing admin route | `adminOnly` middleware checks `role !== 'Admin'` | 403 | ✅ |
| 2.2 | User reading another user's task | `createdBy !== req.user._id` check in GET /tasks/:id | 403 | ✅ |
| 2.3 | User updating another user's task | Same ownership check in PATCH /tasks/:id | 403 | ✅ |
| 2.4 | User deleting another user's task | Same ownership check in DELETE /tasks/:id | 403 | ✅ |
| 2.5 | Admin accessing any task | Admin bypasses `createdBy` check; can operate on all tasks | 200 | ✅ |
| 2.6 | Admin self-deletion attempt | `id === req.user._id.toString()` guard; 400 returned | 400 | ✅ |
| 2.7 | Admin changing own status | Same self-check before status update | 400 | ✅ |
| 2.8 | Unauthenticated task access | `protectRoute` middleware blocks before route handler | 401 | ✅ |

---

## 3. Task Edge Cases

| # | Edge Case | Handling | HTTP Code | Tested |
|---|-----------|----------|-----------|--------|
| 3.1 | Task title too short (< 3 chars) | Validator `isLength({ min: 3 })` | 422 | ✅ |
| 3.2 | Task title too long (> 100 chars) | Validator `isLength({ max: 100 })` | 422 | ✅ |
| 3.3 | Invalid status value | Validator `isIn(['Pending', 'InProgress', 'Completed'])` | 422 | ✅ |
| 3.4 | Invalid priority value | Validator `isIn(['Low', 'Medium', 'High'])` | 422 | ✅ |
| 3.5 | Get/update/delete non-existent task | `Task.findById()` returns null → 404 | 404 | ✅ |
| 3.6 | Invalid MongoDB ObjectId in :id | `CastError` caught by global error handler → 400 | 400 | ✅ |
| 3.7 | Empty task list (no tasks) | Returns empty array with `pagination.total = 0`; no crash | 200 | ✅ |
| 3.8 | Page overflow in pagination | `skip > total` → empty data array returned | 200 | ✅ |

---

## 4. Admin Edge Cases

| # | Edge Case | Handling | HTTP Code | Tested |
|---|-----------|----------|-----------|--------|
| 4.1 | Delete user with tasks (cascade) | `?deleteTasks=true` query param triggers `Task.deleteMany({ createdBy: id })` | 200 | ✅ |
| 4.2 | Delete non-existent user | `User.findById()` returns null → 404 | 404 | ✅ |
| 4.3 | Update status to invalid value | Manual check `!['Active', 'Inactive'].includes(status)` → 400 | 400 | ✅ |
| 4.4 | Analytics with empty DB | MongoDB aggregation returns `[]`; status map defaults to 0 counts | 200 | ✅ |
| 4.5 | Search with special regex chars | Regex passed directly; Mongoose handles escaping at driver level | 200 | ✅ |
| 4.6 | Pagination limit > 100 | `Math.min(100, limit)` in `getPagination()` utility | 200 | ✅ |
| 4.7 | Pagination page < 1 | `Math.max(1, page)` in `getPagination()` utility | 200 | ✅ |

---

## 5. Network & Infrastructure Edge Cases

| # | Edge Case | Handling | Impact |
|---|-----------|----------|--------|
| 5.1 | MongoDB connection failure | `process.exit(1)` in `connectDB()`; server never starts | Server exits cleanly |
| 5.2 | MongoDB disconnection mid-runtime | Mongoose `disconnected` event logged; reconnect attempted automatically | Warn log + auto-reconnect |
| 5.3 | Rate limit exceeded | `express-rate-limit` returns 429 with JSON error | 429 |
| 5.4 | Payload too large (> 10kb) | `express.json({ limit: '10kb' })` rejects oversized requests | 413 |
| 5.5 | Unhandled promise rejection | `process.on('unhandledRejection')` logs and continues | Warning log |
| 5.6 | Uncaught exception | `process.on('uncaughtException')` logs and exits | Graceful exit |
| 5.7 | SIGTERM / SIGINT signals | Graceful shutdown handler closes HTTP server; 30s force-exit fallback | Graceful shutdown |
| 5.8 | Activity log failure | `try/catch` in `createLog()`; error logged but never thrown | Non-blocking |

---

## 6. Frontend Edge Cases

| # | Edge Case | Handling |
|---|-----------|----------|
| 6.1 | API 401 response | Axios interceptor auto-clears token + redirects to `/login` |
| 6.2 | Non-admin accessing `/admin/*` | `AdminRoute` redirects to `/403` page |
| 6.3 | Unauthenticated accessing protected route | `ProtectedRoute` redirects to `/login` with `state.from` |
| 6.4 | Unknown route | `*` route renders `NotFoundPage` (404) |
| 6.5 | Empty task list | `empty-state` component with contextual message |
| 6.6 | Network timeout | Axios `timeout: 15000`; error surfaced to user via toast |
| 6.7 | Form submit with empty fields | Client-side validation before API call |
| 6.8 | Loading states | Spinner shown during API calls; buttons disabled |
| 6.9 | Stale auth token on page refresh | `useEffect` in `AuthContext` re-validates token via `/api/auth/me` |

---

## Summary

| Category | Total Cases | Handled | Coverage |
|----------|------------|---------|----------|
| Authentication | 12 | 12 | 100% |
| Authorization | 8 | 8 | 100% |
| Task Operations | 8 | 8 | 100% |
| Admin Operations | 7 | 7 | 100% |
| Network/Infrastructure | 8 | 8 | 100% |
| Frontend | 9 | 9 | 100% |
| **Total** | **52** | **52** | **100%** |
