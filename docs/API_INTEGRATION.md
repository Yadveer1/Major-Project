# CampusOS REST API & WebSocket Integration

## 1. Centralized HTTP Client
CampusOS utilizes a centralized Axios instance configured in `src/api/client.ts`.

### Key Capabilities:
- **Base URL**: Configured via `VITE_API_BASE_URL` (defaults to `http://localhost:8080/api/v1`).
- **Authorization**: Request interceptor injects `Bearer <accessToken>` stored in localStorage.
- **Automated Token Refresh**: On receiving `401 Unauthorized`, the client queues concurrent failed requests, invokes `POST /auth/refresh` with the refresh token, updates storage, and replays queued requests without requiring user logout.
- **Error Formatting**: Reusable `getErrorMessage(error)` parses standard Spring Boot `ApiResponse` payloads, status codes (401, 403, 404, 409, 422), and network timeouts into human-friendly notifications.

## 2. API Services Contract Matrix

| Domain Module | API Service File | Key Backend Endpoints |
|---|---|---|
| **Authentication** | `authApi.ts` | `POST /auth/login`, `POST /auth/register`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout` |
| **Complaints & SLA** | `complaintApi.ts` | `GET /complaints/categories`, `GET /complaints`, `POST /complaints`, `GET /complaints/:id`, `PATCH /complaints/:id/assign`, `PATCH /complaints/:id/status`, `POST /complaints/:id/comments` |
| **Service Requests** | `serviceRequestApi.ts` | `GET /service-requests/types`, `GET /service-requests`, `POST /service-requests`, `GET /service-requests/:id`, `PATCH /service-requests/:id/assign`, `PATCH /service-requests/:id/status` |
| **Facilities & Bookings** | `facilityApi.ts` | `GET /facilities`, `GET /facilities/:id`, `GET /bookings/availability`, `POST /bookings`, `GET /bookings/me`, `GET /bookings`, `PATCH /bookings/:id/approval` |
| **Events & Attendance** | `eventApi.ts` | `GET /events`, `POST /events`, `GET /events/:id`, `POST /events/:id/register`, `GET /events/:id/attendance/qr`, `POST /events/:id/attendance/verify` |
| **Digital Certificates** | `certificateApi.ts` | `GET /certificates/me`, `POST /certificates`, `GET /certificates/verify/:certificateNumber` (Public) |
| **Clubs & Societies** | `clubApi.ts` | `GET /clubs`, `POST /clubs`, `GET /clubs/:id`, `POST /clubs/:id/members`, `POST /clubs/:id/recruitments`, `POST /clubs/recruitments/:id/apply`, `PATCH /clubs/applications/:id/decision`, `POST /clubs/:id/tasks`, `GET /clubs/:id/tasks`, `PATCH /clubs/tasks/:id/status` |
| **Notices & Bulletin** | `noticeApi.ts` | `GET /notices`, `POST /notices` |
| **Notifications** | `notificationApi.ts` | `GET /notifications`, `PATCH /notifications/:id/read` |
| **Lost & Found** | `lostFoundApi.ts` | `GET /lost-found`, `POST /lost-found`, `GET /lost-found/:id`, `PATCH /lost-found/:id/status`, `POST /lost-found/:id/claims`, `GET /lost-found/:id/claims`, `PATCH /lost-found/claims/:id/decision` |
| **Service Feedback** | `feedbackApi.ts` | `POST /feedback`, `GET /feedback/:referenceType/:referenceId` |
| **Analytics & Telemetry** | `analyticsApi.ts` | `GET /analytics/dashboard`, `GET /analytics/complaints`, `GET /audit-logs` |
| **User Directory** | `userApi.ts` | `GET /users`, `GET /users/:id`, `PUT /users/:id`, `PATCH /users/:id/status`, `PATCH /users/:id/role`, `POST /users/:id/change-password` |
| **Departments** | `departmentApi.ts` | `GET /departments`, `GET /departments/active`, `GET /departments/:id`, `POST /departments`, `PUT /departments/:id`, `PATCH /departments/:id/status` |

## 3. Real-Time STOMP / SockJS WebSocket Integration
Configured in `src/context/WebSocketContext.tsx`.

- **Endpoint**: `/ws` (with SockJS fallback).
- **Destinations Subscribed**:
  - `/user/queue/notifications`: Private notifications targeted to the authenticated student or staff member.
  - `/topic/broadcast`: Public campus-wide bulletins, alerts, and emergency notifications.
- **Reactive Cache Invalidation**: Incoming messages trigger toast alerts with deep-link navigation and automatically invalidate TanStack query keys:
  - `COMPLAINT_UPDATE` -> invalidates `['complaints']` and specific complaint queries
  - `BOOKING_UPDATE` -> invalidates `['bookings']` and `['my-bookings']`
  - `EVENT_UPDATE` -> invalidates `['events']`
  - `CERTIFICATE_ISSUED` -> invalidates `['my-certificates']`
  - `NOTICE_PUBLISHED` -> invalidates `['notices']`
