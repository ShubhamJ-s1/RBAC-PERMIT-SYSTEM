# PermitFlow — RBAC Permit Management System

A production-ready Role-Based Access Control (RBAC) web app built with React
(Vite + Tailwind) on the frontend and an Express + MongoDB + JWT + bcrypt +
Nodemailer backend. Every role sees only the pages it's permitted to see,
both in the sidebar and via route-level guards, and now includes a full
public registration + administrator approval workflow.

## What's new (registration & approval workflow)

- **Login** now collects **Role (dropdown) + User ID + Password** and
  verifies all three server-side, plus account status.
- **Public registration** at `/register` — anyone can request an account,
  but **never as Admin** (excluded from the dropdown both client- and
  server-side). New accounts start as `Pending Approval` and cannot log in
  until an Admin approves them.
- **Bootstrap Admin**: the very first Admin account is created automatically
  on server startup (or manually via `node data/seedAdmin.js`) — never
  through the public form. See "Bootstrapping the first Admin" below.
- **Admin Dashboard additions**: Pending Registration Requests (search/sort/
  filter/pagination + Approve/Reject with optional rejection reason), Create
  User (Admin-only, immediately Active), Roles & Permissions (read-only view
  of the live permission matrix), and an extended User Management page
  (activate/deactivate, lock/unlock, reset password, view details, delete,
  change role).
- **Email notifications** (Nodemailer): new-registration alert to the admin
  mailbox, approval email, and rejection email (with optional reason).

## Permission matrix (source of truth)

Read directly from the uploaded "Page Access Permissions" screenshot and
encoded in `src/config/permissions.js` (frontend) / `backend/data/roles.js`
(backend). Edit **only** those two files to change access rules — nothing
else in the app hardcodes permissions.

| Role | Dashboard | Permits | Create Permit | Reports | Audit Trail | User Mgmt | Master Data | Settings | Pending Requests | Create User | Roles & Permissions |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Admin | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ (locked on) | ✔ (locked on) | ✔ | ✔ | ✔ | ✔ |
| Area Incharge | ✔ | ✔ | ✔ | ✔ | | | | | | | |
| Contractor | ✔ | ✔ | ✔ | | | | | | | | |
| Electrical User | ✔ | ✔ | ✔ | | | | | | | | |
| Instrumentation User | ✔ | ✔ | ✔ | | | | | | | | |
| Maintenance User | ✔ | ✔ | ✔ | | | | | | | | |
| Mechanical User | ✔ | ✔ | ✔ | | | | | | | | |
| Safety Officer | ✔ | ✔ | | ✔ | ✔ | | | | | | |
| Security | ✔ | ✔ | | | | | | | | | |

Admin always keeps User Management + Master Data access so the app can never
be locked out of itself (per the note on the source screenshot). The three
right-most columns are new Admin-only pages added for the registration/
approval workflow.

## Quick start (frontend only, mock auth)

The frontend ships with `USE_MOCK = true` in `src/services/authService.js`
and `src/services/adminService.js`, backed by an in-memory mock database
(`src/services/mockDb.js`) — so the ENTIRE flow (register → pending →
approve/reject → login) works standalone with no backend running:

```bash
cd rbac-app
npm install
npm run dev
```

Open http://localhost:5173. Demo credentials (password `Passw0rd!` for all
except Admin) are listed under "Demo credentials" on the login page:

| Role | User ID | Password |
|---|---|---|
| Admin | `admin` | `Admin@123` |
| Area Incharge | `incharge` | `Passw0rd!` |
| Contractor | `contractor` | `Passw0rd!` |
| Electrical User | `electrical` | `Passw0rd!` |
| Instrumentation User | `instrumentation` | `Passw0rd!` |
| Maintenance User | `maintenance` | `Passw0rd!` |
| Mechanical User | `mechanical` | `Passw0rd!` |
| Safety Officer | `safety` | `Passw0rd!` |
| Security | `security` | `Passw0rd!` |

Two pending registration requests are pre-seeded in the mock DB so the
"Pending Registration Requests" page has data immediately — log in as Admin
and visit **Pending Requests** in the sidebar to approve/reject them.

## Running the real backend (Node/Express/MongoDB/JWT/bcrypt/Nodemailer)

```bash
cd backend
npm install
cp .env.example .env   # then edit MONGO_URI / JWT secrets / SMTP settings
npm run dev             # bootstraps the first Admin automatically on boot
node data/seed.js       # (optional) creates 8 Active dummy non-Admin users
```

Then in `src/services/authService.js` **and** `src/services/adminService.js`,
set `USE_MOCK = false` so the frontend calls the real API (proxied to
`http://localhost:5000` by Vite in dev, see `vite.config.js`).

### Bootstrapping the first Admin

Per enterprise security practice, Admin is **never** created through the
public `/register` form. Instead:

- `server.js` calls `ensureFirstAdmin()` on every boot (see
  `backend/data/seedAdmin.js`) — if an Admin already exists, nothing happens;
  if not, it creates **one**: username `admin`, password `Admin@123`
  (bcrypt-hashed), status `Active`.
- Or run it standalone: `node data/seedAdmin.js`.
- **Change the default password immediately** after first login in a real
  deployment.

### Email notifications (Nodemailer)

Configure `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` /
`ADMIN_NOTIFICATION_EMAIL` in `.env`. If `SMTP_HOST` is left blank, the
backend falls back to a `jsonTransport` that logs the email payload to the
console instead of sending it — so registration/approval/rejection keep
working in local dev without a real mail server.

## Folder structure

```
rbac-app/
  src/
    components/     ProtectedRoute, RoleBasedRoute, PermissionGuard, ConfirmDialog,
                     Sidebar, Navbar, PageShell...
    pages/           Login, Register, Dashboard, Permits, Reports,
                     AdminUsers (User Management), PendingRequests, CreateUser,
                     RolesPermissions, Unauthorized...
    contexts/        AuthContext (user, role, token, login/logout, session timeout),
                     ToastContext (toast notifications)
    hooks/           useAuth, usePermission, useToast
    services/        authService (login/register), adminService (user lifecycle,
                     approvals), emailService (mock), mockDb (in-memory demo data),
                     api (axios + interceptors)
    config/          permissions.js (the matrix + ACCOUNT_STATUS + role lists),
                     routes.jsx (route table)
    utils/           auth.js (JWT helpers), validators.js (email/phone/password rules)
    layouts/         MainLayout (sidebar + navbar shell)
  backend/
    server.js         bootstraps the first Admin, then starts listening
    routes/           auth.js (login/register/refresh/logout), users.js
                     (pending/approve/reject + User Management CRUD + lifecycle)
    models/           User.js (extended schema: username/phone/status/approval
                     metadata, bcrypt hashing via mongoose hooks)
    middleware/       auth.js (requireAuth, requireRole, requirePermission)
    services/         emailService.js (Nodemailer)
    data/            roles.js (mirrors frontend matrix + ACCOUNT_STATUS),
                     seed.js (dummy non-Admin users), seedAdmin.js (bootstrap Admin)
```

## How the RBAC layers fit together

1. **`config/permissions.js`** — the single JSON-like matrix (role → allowed
   page keys), plus `ACCOUNT_STATUS`, `LOGIN_ROLES`, and `REGISTRABLE_ROLES`
   (Admin excluded). Change access here only.
2. **`RoleBasedRoute`** — wraps every route; redirects to `/unauthorized` (403)
   if the logged-in role doesn't have that page key.
3. **`Sidebar`** — calls `usePermission().accessiblePages` to render only the
   links the current role can see; nothing is hidden by CSS, unauthorized
   items are never rendered.
4. **`PermissionGuard`** — inline component for hiding buttons/cards inside a
   page the user *can* reach but only *some* actions should be visible in.
5. **`AuthContext`** — owns the JWT, decodes the role out of it, and
   auto-logs-out when the token expires (`scheduleAutoLogout`).
6. **Account status** (`Pending Approval` / `Active` / `Rejected` /
   `Inactive` / `Locked`) is checked on every login attempt, independently of
   role/permission checks — see `messageForStatus()` in both
   `src/services/authService.js` and `backend/routes/auth.js`.

## Security notes for production

- Set strong, unique values for `JWT_SECRET` / `REFRESH_TOKEN_SECRET`.
- Add HTTPS-only, `httpOnly` cookies instead of `localStorage` if you need
  protection against XSS token theft (current implementation favors simplicity).
- Add rate limiting on `/api/auth/login` and `/api/auth/register` (e.g.
  `express-rate-limit`).
- Add email verification (not just phone/format validation) before an
  account can even reach `Pending Approval`.
- Add a token blocklist (e.g. Redis) if you need real logout invalidation
  before natural JWT expiry.
- Change the bootstrap Admin password immediately after first deployment.
