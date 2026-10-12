# CampusOS Authentication & Authorization Architecture

## 1. Authentication Flow
CampusOS implements a JWT-based authentication lifecycle.

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Staff / Admin
    participant React as React Client (LoginPage)
    participant Store as Zustand authStore
    participant API as Backend (/api/v1/auth)
    participant Storage as Browser LocalStorage

    User->>React: Enters Email & Password
    React->>API: POST /auth/login
    API-->>React: 200 OK (accessToken, refreshToken, user payload)
    React->>Store: Saves user & token state
    Store->>Storage: Sets campusos_access_token & campusos_refresh_token
    Store->>React: Navigates to role home (/student/dashboard, /admin/dashboard)
```

## 2. Token Refresh & Expiration Lifecycle
- When access token expires (typically 15–60 minutes), the backend responds with `401 Unauthorized`.
- The Axios response interceptor intercepts the failure without interrupting the user.
- If `campusos_refresh_token` exists, a single concurrent refresh request is sent to `POST /auth/refresh`.
- When new access & refresh tokens are returned, the storage is updated, and all queued failed requests are re-executed with the new authorization header.
- If refresh token is expired or revoked, `authStore.logout()` is dispatched, wiping tokens and redirecting to `/login`.

## 3. Session Restoration
- On application boot (`App.tsx`), `initAuth()` is invoked.
- Cached user credentials in LocalStorage provide instant UI hydration.
- In the background, `GET /auth/me` validates token freshness against the institutional database.

## 4. Institutional Roles & Guarded Access
Frontend routes are wrapped in `RoleRoute`:
- `STUDENT`: Limited to student workflows, personal complaints, event registrations, and certificates.
- `STAFF`: Workdesk for resolving assigned complaints and recording event attendance.
- `CLUB_COORDINATOR`: Access to club recruitments, task board, and applicant decisions.
- `HOD`: Departmental approvals for venue bookings and complaints oversight.
- `ADMIN` & `SUPER_ADMIN`: Comprehensive institution-wide user directory, department management, and security audit telemetry.

> **Security Note**: Frontend role checks enhance UX; backend Spring Security filters (`@PreAuthorize("hasAnyRole(...)")`) remain authoritative.
