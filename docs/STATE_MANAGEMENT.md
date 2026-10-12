# CampusOS State Management Architecture

## 1. Dual-Tier State Philosophy
CampusOS strictly separates **Server State** from **Client/UI State** to prevent unnecessary duplication, stale caches, and complex global sync bugs.

```
                          ┌───────────────────────────────────────┐
                          │         State Architecture            │
                          └──────────────────┬────────────────────┘
                                             │
               ┌─────────────────────────────┴─────────────────────────────┐
               ▼                                                           ▼
    ┌──────────────────────┐                                    ┌──────────────────────┐
    │     Server State     │                                    │   Client / UI State  │
    │  (TanStack Query v5) │                                    │     (Zustand v5)     │
    └──────────┬───────────┘                                    └──────────┬───────────┘
               │                                                           │
     • Complaints & SLAs                                         • JWT Access & Refresh Tokens
     • Service Requests                                          • Current Authenticated User
     • Facilities & Bookings                                     • Desktop Sidebar Collapse
     • Events & Registrations                                    • Mobile Drawer Visibility
     • Digital Certificates                                      • Dark / Light Theme Mode
     • Clubs & Recruitments
     • Notices & Bulletins
     • Real-time WebSocket Invalidation
```

## 2. Server State with TanStack Query
- **Query Keys Structure**:
  - `['complaints', page, size, query, status, priority]`
  - `['complaint', id]`
  - `['service-requests', page, statusFilter]`
  - `['service-types']`
  - `['facilities']`
  - `['bookings-me']` / `['bookings-all']`
  - `['events']` / `['event', id]`
  - `['my-certificates']`
  - `['clubs']` / `['club', id]` / `['club-tasks', id]`
  - `['notices']`
  - `['notifications']`
  - `['audit-logs', page]`
  - `['admin-dashboard-summary']`
  - `['complaint-analytics']`

- **Mutations & Invalidation**: Every mutation (filing complaint, updating status, reserving facility, submitting feedback) invalidates the corresponding query key, triggering an automatic background refetch to ensure UI freshness without page reloads.

## 3. Client State with Zustand
- `useAuthStore`: Manages `user`, `accessToken`, `refreshToken`, `login()`, `register()`, `logout()`, `initAuth()`.
- `useUIStore`: Manages `sidebarCollapsed`, `mobileDrawerOpen`, `theme` with automatic `dark` class toggling on `document.documentElement`.
