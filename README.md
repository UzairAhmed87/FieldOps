# FieldOps — Field Service Management Platform

A full-stack platform for managing field service jobs between clients, technicians, and admins. Built with React, Node.js, Express, and MongoDB.

---

## Quick Start

### Prerequisites
- Node.js v16+
- MongoDB running locally (`mongodb://localhost:27017`)

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in MONGODB_URI, JWT_SECRET, REFRESH_TOKEN_SECRET
npm run dev            # starts on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev            # starts on http://localhost:3000
```

### 3. Seed the Admin account
```bash
cd backend
node scripts/seedAdmin.js
```

---

## Roles

| Role        | What they can do                                                                 |
|-------------|----------------------------------------------------------------------------------|
| Admin       | Manage jobs, assign technicians, manage categories, view platform-wide analytics |
| Technician  | View assigned tasks, start/complete jobs via OTP, map view, personal analytics   |
| Client      | Submit service requests, track job status, receive OTP codes, personal analytics |

---

## Key Features

### Job Lifecycle
Jobs follow a strict state machine: `pending → assigned → in-progress → completed` (or `cancelled`).

### OTP / Code Verification
Every job transition is verified by a 6-digit code:
- **Start code** — generated at assignment, sent to the client. When the technician clicks "Start Job", the code is automatically re-sent to the client's notification bell so they have it ready.
- **End code** — generated when the job starts, sent to the client. Required to mark the job complete.

This ensures both parties are physically present and in agreement at each transition.

### Geofencing (Middleware Ready — Not Yet Wired)
A `geofence.js` middleware is implemented and calculates distance via the Haversine formula. It is **not yet applied to routes** — wiring it to status transitions is a planned next step.

### In-App Notifications
A notification bell in the header polls every 30 seconds. Clients receive OTP codes, technicians receive assignment alerts, and admins receive new request alerts — all without email or SMS.

### Analytics Dashboards
Every role gets a personalised analytics dashboard with KPI stat cards, a 6-month trend line chart, a status breakdown pie chart, and a jobs-by-category bar chart.

---

## Project Structure

```
fieldops/
├── backend/
│   ├── controllers/     # analyticsController, authController, categoryController, jobController
│   ├── middleware/       # auth (JWT + RBAC), geofence (100m check)
│   ├── models/           # User, Job, Category, Notification
│   ├── routes/           # analytics, auth, categories, jobs, notifications, technicians
│   ├── scripts/          # seedAdmin.js
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/common/   # AppLayout, Header, Sidebar, CalendarView, StatusBadge
        ├── context/             # AuthContext (global auth state + axios interceptor)
        └── pages/
            ├── dashboards/      # AdminDashboard, TechnicianDashboard, ClientDashboard, shared
            ├── Dashboard.jsx    # Role router
            ├── Tasks.jsx        # Technician task list + OTP modal
            ├── Jobs.jsx         # Admin job management
            ├── NewRequest.jsx   # Client request form
            ├── MapView.jsx      # Technician map
            ├── History.jsx      # Technician completed jobs
            ├── Technicians.jsx  # Admin technician roster
            ├── Categories.jsx   # Admin category management
            ├── CalendarPage.jsx # Scheduled jobs calendar
            └── Auth.jsx         # Login / register
```

---

## API Reference

| Method | Endpoint                              | Role              | Description                          |
|--------|---------------------------------------|-------------------|--------------------------------------|
| POST   | `/api/auth/register`                  | Public            | Register a new user                  |
| POST   | `/api/auth/login`                     | Public            | Login, returns access + refresh tokens |
| POST   | `/api/auth/refresh`                   | Public            | Rotate access token                  |
| GET    | `/api/jobs`                           | All               | List jobs (filtered by role). Returns `{ data, total, page, totalPages }` |
| POST   | `/api/jobs`                           | Client, Admin     | Create a new job request             |
| PATCH  | `/api/jobs/:id/assign`                | Admin             | Assign technician + generate start code |
| PATCH  | `/api/jobs/:id/status`                | Technician, Admin | Update job status with OTP code      |
| POST   | `/api/jobs/:id/resend-start-code`     | Technician, Admin | Re-send start code to client         |
| GET    | `/api/categories`                     | All               | List categories. Returns `{ data, total, page, totalPages }` |
| POST   | `/api/categories`                     | Admin             | Create category                      |
| GET    | `/api/notifications`                  | All               | Get own notifications (latest 20)    |
| PATCH  | `/api/notifications/read-all`         | All               | Mark all notifications as read       |
| PATCH  | `/api/notifications/:id/read`         | All               | Mark one notification as read        |
| GET    | `/api/analytics`                      | Admin             | Platform-wide analytics              |
| GET    | `/api/analytics/technician`           | Technician        | Personal job analytics               |
| GET    | `/api/analytics/client`               | Client            | Personal request analytics           |
| GET    | `/api/technicians`                    | Admin             | List technicians. Returns `{ data, total, page, totalPages }` |

---

## Environment Variables

```env
# backend/.env
MONGODB_URI=mongodb://localhost:27017/fieldops
JWT_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
PORT=5000
```

---

## Trade-offs & Decisions

**Polling over WebSockets** — 30-second polling is simpler, more robust for an MVP, and sufficient for field operations where status changes happen on a human timescale.

**In-app OTP over SMS** — Keeps the stack lean (no Twilio/SendGrid dependency) while still enforcing physical presence verification at each job transition.

**Manual technician onboarding** — Admins register technicians directly. An invite-link flow is a natural next step.

**Nominatim for geocoding** — Free, no API key required, ideal for local development. Has rate limits; swap for Google Maps or Mapbox in production.

---

## Next Steps

- Docker + docker-compose for single-command setup
- Email/SMS delivery for OTP codes (SendGrid / Twilio)
- Before/after photo uploads by technicians
- Date-range filtering on analytics
- Invite-link technician onboarding
- Wire `geofence.js` middleware to status transition routes
