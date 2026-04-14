# Architecture — FieldOps

## Overview

FieldOps follows a **MERN-lite** architecture split into two independent apps that communicate over a REST API.

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (Client)                    │
│          React 19 + Vite + Tailwind CSS v4              │
│                  Port 3000 (dev)                        │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP / Axios (JWT Bearer)
┌────────────────────────▼────────────────────────────────┐
│                  Express 5 REST API                     │
│                  Node.js + Mongoose                     │
│                  Port 5000 (dev)                        │
└────────────────────────┬────────────────────────────────┘
                         │ Mongoose ODM
┌────────────────────────▼────────────────────────────────┐
│                      MongoDB                            │
│          Collections: users, jobs, categories,          │
│                       notifications                     │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer      | Technology              | Version  | Reason                                                              |
|------------|-------------------------|----------|---------------------------------------------------------------------|
| Frontend   | React                   | 19.x     | Component model, hooks, fast rendering                              |
| Frontend   | Vite                    | 8.x      | Near-instant HMR, ESM-native build                                  |
| Frontend   | Tailwind CSS            | 4.x      | Utility-first, no runtime overhead                                  |
| Frontend   | React Router DOM        | 7.x      | Client-side routing with nested layouts                             |
| Frontend   | Recharts                | 3.x      | Composable chart library built on D3                                |
| Frontend   | Axios                   | 1.x      | HTTP client with interceptors for auth headers                      |
| Frontend   | Lucide React            | 1.x      | Consistent icon set                                                 |
| Backend    | Node.js + Express       | 5.x      | Minimal, fast, huge middleware ecosystem                            |
| Backend    | Mongoose                | 9.x      | Schema validation + ODM for MongoDB                                 |
| Backend    | jsonwebtoken            | 9.x      | Stateless JWT auth with role claims                                 |
| Backend    | bcryptjs                | 3.x      | Password hashing                                                    |
| Database   | MongoDB                 | —        | Flexible schema, native GeoJSON + 2dsphere indexing for geofencing  |

---

## Project Structure

```
fieldops/
├── backend/
│   ├── controllers/
│   │   ├── analyticsController.js   # Admin, technician, client analytics
│   │   ├── authController.js        # Register, login, token refresh
│   │   ├── categoryController.js    # CRUD for job categories
│   │   └── jobController.js         # Job lifecycle + OTP/code logic
│   ├── middleware/
│   │   ├── auth.js                  # JWT protect + role authorize
│   │   └── geofence.js              # 100m proximity check
│   ├── models/
│   │   ├── Category.js
│   │   ├── Job.js                   # Core model with GeoJSON + codes
│   │   ├── Notification.js
│   │   └── User.js
│   ├── routes/
│   │   ├── analyticsRoutes.js       # /api/analytics (admin, technician, client)
│   │   ├── authRoutes.js            # /api/auth
│   │   ├── categoryRoutes.js        # /api/categories
│   │   ├── jobRoutes.js             # /api/jobs
│   │   ├── notificationRoutes.js    # /api/notifications
│   │   └── technicianRoutes.js      # /api/technicians
│   ├── scripts/
│   │   └── seedAdmin.js             # One-time admin seed script
│   └── server.js                    # Express app entry point
│
└── frontend/
    └── src/
        ├── components/
        │   └── common/
        │       ├── AppLayout.jsx    # Shell: sidebar + header wrapper
        │       ├── CalendarView.jsx # Shared calendar component
        │       ├── Header.jsx       # Top bar with notification bell
        │       ├── Sidebar.jsx      # Role-aware navigation
        │       └── StatusBadge.jsx  # Job status pill
        ├── context/
        │   └── AuthContext.jsx      # Global auth state + axios token injection
        ├── pages/
        │   ├── dashboards/
        │   │   ├── AdminDashboard.jsx       # KPIs, charts, quick nav
        │   │   ├── TechnicianDashboard.jsx  # Personal job analytics
        │   │   ├── ClientDashboard.jsx      # Personal request analytics
        │   │   └── shared.jsx               # StatCard, STATUS_COLORS, PIE_FALLBACK
        │   ├── Auth.jsx             # Login / register page
        │   ├── CalendarPage.jsx     # Calendar view of scheduled jobs
        │   ├── Categories.jsx       # Admin: manage service categories
        │   ├── ClientOverview.jsx   # Client: personalised job dashboard
        │   ├── Dashboard.jsx        # Role router → correct dashboard
        │   ├── History.jsx          # Technician: completed job history
        │   ├── Jobs.jsx             # Admin: full job management
        │   ├── MapView.jsx          # Technician: map of assigned jobs
        │   ├── NewRequest.jsx       # Client: submit new service request
        │   ├── Tasks.jsx            # Technician: active task list + OTP flow
        │   └── Technicians.jsx      # Admin: technician roster
        ├── App.jsx                  # Route definitions
        └── main.jsx                 # React entry point
```

---

## Authentication & RBAC

### Token Strategy
- `accessToken` (15 min) — sent as `Authorization: Bearer <token>` on every request
- `refreshToken` (7 days) — stored in MongoDB, used to rotate access tokens via `REFRESH_TOKEN_SECRET`

### Roles
| Role        | Access                                                                 |
|-------------|------------------------------------------------------------------------|
| `admin`     | Full access: jobs, technicians, clients, categories, all analytics     |
| `technician`| Own tasks, map view, history, personal analytics                       |
| `client`    | Own requests, new request form, personal analytics                     |

The `protect` middleware validates the JWT. The `authorize(...roles)` middleware gates specific routes by role.

---

## Job Lifecycle & OTP Flow

Jobs move through a defined state machine:

```
pending → assigned → in-progress → completed
                  ↘ cancelled
```

### Start Code (OTP)
1. Admin assigns a job → backend generates a 6-digit `startCode` and sends it to the **client** via an in-app notification.
2. Technician arrives and clicks **Start Job** → frontend calls `POST /api/jobs/:id/resend-start-code`, which re-sends the start code to the client's notification bell (ensures they have it ready).
3. Technician enters the code in the modal → `PATCH /api/jobs/:id/status` with `status: in-progress` validates the code.
4. On success, a 6-digit `endCode` is generated and sent to the client.
5. Technician clicks **Complete Job**, enters the end code → job moves to `completed`, both codes are cleared from the document.

### Geofencing (Middleware Ready — Not Yet Wired)
A `geofence.js` middleware exists and implements the Haversine formula to check whether the technician's coordinates are within **100 metres** of the job site. The middleware is **not currently applied to any route** — wiring it to the `PATCH /api/jobs/:id/status` route is a planned next step.

---

## Analytics Endpoints

| Endpoint                    | Role        | Returns                                                        |
|-----------------------------|-------------|----------------------------------------------------------------|
| `GET /api/analytics`        | admin       | Platform-wide totals, monthly trend, status pie, category bar  |
| `GET /api/analytics/technician` | technician | Own job totals, completion rate, monthly trend, category breakdown |
| `GET /api/analytics/client` | client      | Own request totals, status counts, monthly trend, category breakdown |

Each dashboard (Admin, Technician, Client) fetches its own endpoint and renders KPI stat cards + Recharts line/pie/bar charts.

---

## Notification System

Notifications are stored in MongoDB and polled by the frontend every **30 seconds** via `GET /api/notifications`. They appear in the header bell icon.

| Trigger                        | Recipient   | Type            |
|--------------------------------|-------------|-----------------|
| New job request submitted      | Admin       | `new_request`   |
| Job assigned to technician     | Technician  | `job_assignment`|
| Start code issued / re-sent    | Client      | `job_code`      |
| Job started (end code issued)  | Client      | `job_code`      |
| Job status changed             | Client      | `job_status`    |

> No email or SMS integration — notifications are in-app only. External delivery (SendGrid, Twilio) is a planned next step.

---

## Deliberate Trade-offs

**Polling over WebSockets** — Socket.io adds connection management complexity that isn't justified for an MVP. The 30-second poll interval is sufficient for field operations where status changes happen on a human timescale.

**In-app OTP over SMS** — The start/end code system uses in-app notifications rather than SMS. This keeps the stack dependency-free while still enforcing the client-confirmation workflow.

**No Docker / CI** — Out of scope for the current build. Containerisation is listed as a next step.
