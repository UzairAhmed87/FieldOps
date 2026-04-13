# FieldOps - Field Service Management Platform

FieldOps is a simplified management platform for field technicians, service jobs, and client interaction. Built with React, Node.js, and MongoDB.

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js (v16+)
- MongoDB running locally at `mongodb://localhost:27017`

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env # Ensure MONGODB_URI and JWT secrets are set
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The app will be available at `http://localhost:3000`.

---

## 🛠 Project Structure
- `/backend`: Express API, Mongoose models, and Auth middleware.
- `/frontend`: Vite + React UI with Tailwind CSS.
- `/docs`: Architecture and Design rationale.

---

## 🧐 Assumptions & Decisions

### 1. Role Justification
- **Admin**: Full control. Assumption: The platform is for a small company, so Admin manages everything from categories to technicians.
- **Technician**: Mission-oriented. Assumption: Technicians only need to see their active assignments and a way to signal status transitions.
- **Client**: Request-oriented. Assumption: Clients provide the "source of truth" for location and job details.

### 2. Tracking Progress (Geofencing)
The brief leaves "tracking progress" open. I decided to implement a **100m Geofencing Constraint**:
- Technicians **cannot** start or finish a job unless their device coordinates (via browser API) are within 100m of the job's target location.
- *Reasoning*: Ensures data integrity and prevents "false completions" from off-site.

### 3. Smart Assignment
Categorization isn't just a label; it's a **Skill Matching** system.
- Admins see a "TOP SPECIALIST MATCH" filter when assigning jobs to ensure the right tech gets the right job.

---

## ⚖️ Trade-offs
- **Polling vs WebSockets**: I used a standard polling/refresh model for notifications. While WebSockets (Socket.io) provide a "wow" factor, polling is more robust and pragmatic for an MVP within 10 hours.
- **Manual Tech Onboarding**: Admins manually register technicians. In a larger system, I would implement an invite-link flow.
- **Nominatim API**: used for location auto-suggestion. It's free and requires no API key, making local setup effortless, though it has rate limits for heavy production use.

---

## 📋 What's Missing / Next Steps
- **Production Build**: Dockerizing the application for single-command deployment.
- **Advanced Filtering**: Date range filtering for the Admin dashboard.
- **File Uploads**: Allowing technicians to upload "before/after" photos of the job.
- **Email Alerts**: Integrating SendGrid/Nodemailer for external notifications.
