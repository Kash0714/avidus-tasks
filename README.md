# Avidus Task Management — Role-Based Access & Activity Tracking

A full-stack task management platform with role-based access control, admin dashboard, and activity logging.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Frontend | React.js, React Router v6 |
| Charts | Recharts |
| HTTP Client | Axios |

---

## Project Structure

```
project/
├── backend/
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, GetMe
│   │   ├── taskController.js      # User CRUD for own tasks
│   │   ├── adminController.js     # Admin: users, tasks, analytics
│   │   └── activityController.js  # Activity log retrieval
│   ├── middleware/
│   │   ├── authMiddleware.js      # protect, adminOnly, authorize
│   │   └── activityLogger.js      # Reusable log helper
│   ├── models/
│   │   ├── User.js                # name, email, password, role, status
│   │   ├── Task.js                # title, desc, status, priority, createdBy
│   │   └── ActivityLog.js         # user, action, description, metadata
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── userRoutes.js
│   │   └── activityRoutes.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/common/
    │   │   ├── Layout.jsx          # Sidebar + main layout
    │   │   ├── Layout.css          # Global styles + design system
    │   │   └── RouteGuards.jsx     # ProtectedRoute, AdminRoute, GuestRoute
    │   ├── context/
    │   │   └── AuthContext.jsx     # Auth state, login, logout, isAdmin
    │   ├── pages/
    │   │   ├── auth/
    │   │   │   ├── Login.jsx
    │   │   │   └── Register.jsx
    │   │   ├── user/
    │   │   │   ├── Dashboard.jsx   # Stats + recent tasks
    │   │   │   ├── MyTasks.jsx     # Full CRUD for own tasks
    │   │   │   └── ActivityLog.jsx # Own activity log
    │   │   └── admin/
    │   │       ├── AdminOverview.jsx # Analytics + charts
    │   │       ├── AdminUsers.jsx    # User management
    │   │       └── AdminTasks.jsx    # Task monitoring
    │   ├── utils/
    │   │   └── api.js              # Axios instance + all API calls
    │   ├── App.jsx                 # Routes
    │   └── index.js
    └── package.json
```

---

## Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB running locally or a MongoDB Atlas URI

### 1. Clone & branch setup (Git workflow)
```bash
# Clone the repo
git clone <your-repo-url>
cd <repo-name>

# Create a new branch for this feature
git checkout -b feature/role-based-access-activity-tracking
```

### 2. Backend setup
```bash
cd backend
npm install

# Copy and fill in env vars
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET

npm run dev    # starts on http://localhost:5000
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm start      # starts on http://localhost:3000
```

---

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/avidus_tasks
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

---

## API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Protected | Get current user |

### Tasks (User - own tasks only)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/tasks` | Protected | Get own tasks (filterable) |
| POST | `/api/tasks` | Protected | Create task |
| GET | `/api/tasks/:id` | Protected | Get single own task |
| PUT | `/api/tasks/:id` | Protected | Update own task |
| DELETE | `/api/tasks/:id` | Protected | Delete own task |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/analytics` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | All users (filterable, paginated) |
| DELETE | `/api/admin/users/:id` | Admin | Delete user + their tasks |
| PATCH | `/api/admin/users/:id/status` | Admin | Set Active/Inactive |
| PATCH | `/api/admin/users/:id/role` | Admin | Set Admin/User |
| GET | `/api/admin/tasks` | Admin | All tasks (filterable, paginated) |
| DELETE | `/api/admin/tasks/:id` | Admin | Delete any task |

### Activity Logs
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/activity` | Protected | Admin: all logs; User: own logs |

---

## Role-Based Access Control

### User Permissions
- ✅ Register / Login
- ✅ View and manage **own tasks only**
- ✅ View **own activity log**
- ❌ Cannot access admin routes or other users' data

### Admin Permissions
- ✅ All user permissions
- ✅ View all users (search, filter, paginate)
- ✅ Delete any user (cascades to their tasks)
- ✅ Toggle user status (Active / Inactive)
- ✅ Toggle user role (Admin / User)
- ✅ View all tasks across all users
- ✅ Delete any task
- ✅ View analytics dashboard with charts
- ✅ View all activity logs

---

## Activity Tracking

The following events are automatically logged:

| Event | Trigger |
|-------|---------|
| `LOGIN` | Successful authentication |
| `TASK_CREATED` | User creates a task |
| `TASK_UPDATED` | User updates a task |
| `TASK_DELETED` | User or admin deletes a task |
| `USER_CREATED` | New user registered |
| `USER_UPDATED` | Role changed by admin |
| `USER_DELETED` | User deleted by admin |
| `STATUS_CHANGED` | Status toggled by admin |

---

## Git Workflow (Task Requirements)

```bash
# 1. Create branch (already done above)
git checkout -b feature/role-based-access-activity-tracking

# 2. Stage and commit all changes
git add .
git commit -m "feat: implement role-based access and user activity tracking

- Add User roles (Admin/User) with status (Active/Inactive)
- Add authorization middleware (protect, adminOnly)
- Add Admin APIs: view/delete users, update status/role, view all tasks
- Add Activity Log system tracking login, task and user events
- Add Admin Dashboard: Overview with charts, User Management, Task Monitoring
- Add Role-Based UI: admin-only sidebar menu, protected routes
- Add Analytics: total users, tasks, completed/pending breakdown"

# 3. Push to remote
git push origin feature/role-based-access-activity-tracking

# 4. Open a Pull Request on GitHub
# Title: "feat: Role-Based Access Control & Activity Tracking"
# Description: Link to task, list changes, add screenshots
```

---

## Frontend Pages

| Route | Role | Page |
|-------|------|------|
| `/login` | Guest | Login |
| `/register` | Guest | Register |
| `/dashboard` | User/Admin | Personal stats + recent tasks |
| `/tasks` | User/Admin | My tasks CRUD |
| `/activity` | User/Admin | Own activity log |
| `/admin` | Admin only | Analytics overview + charts |
| `/admin/users` | Admin only | User management |
| `/admin/tasks` | Admin only | All tasks monitoring |
| `/admin/logs` | Admin only | Full activity log |
