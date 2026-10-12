# CampusOS — REST API & WebSocket Design Specification

## 1. Global API Standards

### 1.1 Base URI & Versioning
All REST endpoints are prefixed with:
```
/api/v1
```

### 1.2 Unified Response Envelope
Every successful response returns a consistent JSON envelope:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "timestamp": "2026-09-30T04:15:00.123Z"
}
```

### 1.3 Unified Error Envelope
Any client or server error returns a structured error envelope:
```json
{
  "success": false,
  "message": "Invalid credentials or request data",
  "errorCode": "VALIDATION_FAILED",
  "status": 400,
  "path": "/api/v1/complaints",
  "timestamp": "2026-09-30T04:15:00.123Z",
  "validationErrors": {
    "title": "Title must be between 3 and 150 characters",
    "location": "Location is required"
  }
}
```

### 1.4 Standard HTTP Status Codes
| Code | Meaning | Usage Scenario in CampusOS |
| :--- | :--- | :--- |
| `200 OK` | Success | Successful GET, PATCH, or token refresh |
| `201 CREATED` | Resource Created | Successful registration, complaint creation, booking submission |
| `400 BAD REQUEST` | Validation Failed | Missing mandatory fields, end time before start time |
| `401 UNAUTHORIZED` | Authentication Missing | Missing, expired, or tampered JWT Bearer token |
| `403 FORBIDDEN` | Access Denied | Student attempting admin action, accessing another user's private data |
| `404 NOT FOUND` | Resource Missing | Non-existent entity ID or invalid certificate number |
| `409 CONFLICT` | Concurrency / Duplicate | Overlapping facility booking slot, duplicate event registration |
| `500 INTERNAL ERROR`| Server Error | Unhandled server exception with sanitized error message |

---

## 2. API Endpoints Catalog

### 2.1 Authentication & Profile (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Self-service student registration.
- `POST /api/v1/auth/login` — Authenticate credentials, returns access & refresh tokens.
- `GET /api/v1/auth/me` — Retrieve authenticated user profile with roles and permissions.
- `POST /api/v1/auth/refresh` — Rotate refresh token and obtain new access token.
- `POST /api/v1/auth/logout` — Invalidate refresh token and active session.
- `POST /api/v1/auth/forgot-password` — Dispatch password reset token.
- `POST /api/v1/auth/reset-password` — Finalize password reset with cryptographic token.

### 2.2 Complaints & SLA Management (`/api/v1/complaints`)
- `GET /api/v1/complaints/categories` — Catalog of active complaint categories.
- `POST /api/v1/complaints` — File a new complaint with automatic ML-heuristic classification.
- `GET /api/v1/complaints` — Paginated and filtered search across campus grievances.
- `GET /api/v1/complaints/{id}` — Detailed view with timeline audit trail and comments.
- `PATCH /api/v1/complaints/{id}/assign` — Assign ticket to department or staff member.
- `PATCH /api/v1/complaints/{id}/status` — Transition status (`IN_PROGRESS`, `RESOLVED`).
- `POST /api/v1/complaints/{id}/reopen` — Reopen complaint if unresolved, resetting SLA.
- `POST /api/v1/complaints/{id}/comments` — Add public update or internal staff note.

### 2.3 Facilities & Bookings (`/api/v1/facilities`, `/api/v1/bookings`)
- `GET /api/v1/facilities` — Browse campus physical facilities and rooms.
- `POST /api/v1/facilities` — Create new facility (Admin only).
- `GET /api/v1/bookings/availability` — Check slot availability for date and time range.
- `POST /api/v1/bookings` — Request a booking slot (Concurrency-safe).
- `GET /api/v1/bookings` — Search and filter bookings.
- `PATCH /api/v1/bookings/{id}/approval` — Approve or reject booking (HOD / Admin).
- `POST /api/v1/bookings/{id}/cancel` — Cancel a booking request.

### 2.4 Clubs & Events (`/api/v1/clubs`, `/api/v1/events`)
- `GET /api/v1/clubs` — List campus clubs and societies.
- `POST /api/v1/clubs` — Register new club.
- `GET /api/v1/events` — List published events.
- `POST /api/v1/events` — Create event (Admin / Club Coordinator).
- `POST /api/v1/events/{id}/register` — Register for event (Capacity enforced).
- `POST /api/v1/events/{id}/cancel-registration` — Cancel event ticket.
- `GET /api/v1/events/{id}/attendance/qr` — Generate signed QR token payload.
- `POST /api/v1/events/{id}/attendance/verify` — Scan student QR and mark attendance.

### 2.5 Academic & Extracurricular Certificates (`/api/v1/certificates`)
- `POST /api/v1/certificates` — Issue tamper-proof certificate (Admin / Coordinator).
- `GET /api/v1/certificates/me` — View logged-in student's earned credentials.
- `GET /api/v1/certificates/verify/{certificateNumber}` — **Public verification endpoint** (No authentication required).

### 2.6 Bulletin & Real-Time Alerts (`/api/v1/notices`, `/api/v1/notifications`)
- `GET /api/v1/notices` — View active notices targeted to user role.
- `POST /api/v1/notices` — Publish announcement with optional pinned flag.
- `GET /api/v1/notifications` — View user notification inbox.
- `PATCH /api/v1/notifications/{id}/read` — Mark notification as acknowledged.

### 2.7 Executive Analytics & Audit Logs (`/api/v1/analytics`, `/api/v1/audit-logs`)
- `GET /api/v1/analytics/dashboard` — High-level KPI summary cards.
- `GET /api/v1/analytics/complaints` — SLA compliance rates, department resolution trends.
- `GET /api/v1/analytics/facilities` — Asset utilization heatmaps.
- `GET /api/v1/audit-logs` — Immutable audit trail (Admin only).

---

## 3. Real-Time WebSocket Architecture (STOMP)

### 3.1 Connection Protocol
- **Endpoint:** `ws://localhost:8080/ws-campusos`
- **Supported Transports:** WebSocket with SockJS fallback.
- **Protocol:** STOMP over WebSocket.

### 3.2 Subscribed Channels
1. **Public Notice Broadcasts:**
   - Channel: `/topic/notices`
   - Payload: New bulletin notices published in real-time.
2. **User-Specific Direct Alerts:**
   - Channel: `/user/queue/notifications`
   - Payload: Real-time ticket updates, booking approvals, and urgent alerts.
