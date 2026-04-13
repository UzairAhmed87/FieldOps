# Architecture Document - FieldOps

## System Design
FieldOps follows a standard **MERN-lite** (MongoDB, Express, React, Node) architecture. The system is split into two primary components:
1.  **Frontend (SPA)**: A React application built with Vite, utilizing Tailwind CSS for styling and Axios for API communication.
2.  **Backend (REST API)**: A Node.js server using Express, with Mongoose for Object Data Modeling (ODM).

## Tech Stack Justification
- **Node.js & Express**: Chosen for rapid development and the vast ecosystem of middleware for authentication (JWT) and security (CORS).
- **MongoDB**: Used for its flexible schema (perfect for evolving "Job" details) and native **GeoJSON** support, which powers our Geofencing logic.
- **Tailwind CSS**: Allows for a premium, custom UI without the overhead of heavy component libraries.
- **JWT + Refresh Tokens**: Provides a secure way to maintain user sessions while allowing for fine-grained role-based access control (RBAC).

## Database Design
### Key Relationships
- **User ↔ Job**: One-to-many. A User (Client) can have many Jobs. A User (Technician) can be assigned many Jobs.
- **Category ↔ Job**: Many-to-one. Every job belongs to a specialty category.
- **User ↔ Category**: Many-to-many. Technicians can have multiple skill categories (onboarded by Admin).

### Integrity & Safety
- **Activity History**: Instead of just updating a status string, every change is pushed to an `activityHistory` array in the Job document. This satisfies the "activity history" requirement and ensures data auditability.
- **GeoJSON Indexing**: `2dsphere` indexing on the Job location ensures efficient proximity checks.

## Auth Strategy
We use a **Double-Token Strategy**:
- `accessToken` (15m): Included in the Authorization header.
- `refreshToken` (7d): Stored in the database and used to rotate access tokens.
- **RBAC**: Middleware checks roles (`admin`, `technician`, `client`) before granting access to sensitive routes like `job/assign` or `category/create`.

## Deliberate Non-Feature: Real-time (Socket.io)
I chose **not** to build real-time socket-based notifications. 
- *Reasoning*: In a 10-hour build, the complexity of managing socket connections, heartbeats, and reliable delivery across restarts outweighs the immediate benefit. I implemented a robust polling-friendly notification model in the DB instead.
