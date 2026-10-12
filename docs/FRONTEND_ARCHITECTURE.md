# CampusOS Frontend Architecture

## 1. Architecture Overview
CampusOS is designed as a modern, high-performance Single Page Application (SPA) built using React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, and Zustand.

The frontend serves as the centralized digital interface for college operations across 7 specialized roles:
- `STUDENT`
- `FACULTY`
- `STAFF`
- `CLUB_COORDINATOR`
- `HOD`
- `ADMIN`
- `SUPER_ADMIN`

```mermaid
graph TD
    Client[Browser Client] --> Router[React Router v7 / Protected Routes]
    Router --> PublicLayout[Public Layout: Landing, Verify]
    Router --> AuthLayout[Auth Layout: Login, Register]
    Router --> AppLayout[App Layout: Desktop Sidebar, TopNav, Mobile Drawer]
    
    AppLayout --> QueryClient[TanStack Query Server State Cache]
    AppLayout --> ZustandStores[Zustand Stores: Auth & UI]
    AppLayout --> WebSocketProvider[STOMP over SockJS /ws]
    
    QueryClient --> AxiosClient[Centralized Axios Client]
    AxiosClient --> BackendAPI[Spring Boot REST API /api/v1]
    WebSocketProvider --> BackendBroker[Spring Boot In-Memory STOMP Broker]
```

## 2. Directory Structure
```
frontend/
├── src/
│   ├── api/                  # Centralized Axios client & typed service modules
│   │   ├── client.ts         # Base client, JWT injection, 401 refresh interceptors
│   │   ├── authApi.ts
│   │   ├── complaintApi.ts
│   │   ├── serviceRequestApi.ts
│   │   ├── facilityApi.ts
│   │   ├── eventApi.ts
│   │   ├── certificateApi.ts
│   │   ├── clubApi.ts
│   │   ├── noticeApi.ts
│   │   ├── notificationApi.ts
│   │   ├── lostFoundApi.ts
│   │   ├── feedbackApi.ts
│   │   ├── analyticsApi.ts
│   │   ├── userApi.ts
│   │   └── departmentApi.ts
│   ├── components/           # Atomic & reusable design system
│   │   ├── ui/               # Button, Input, Select, Textarea, Badge, Card, Modal, Table, Tabs, Pagination
│   │   ├── layout/           # Sidebar, TopNav, MobileDrawer, NotificationCenter
│   │   └── common/           # Skeletons, ErrorBoundary, EmptyState
│   ├── context/              # STOMP WebSocket provider & live query invalidation
│   ├── features/             # Domain features (Complaints modals, Feedback modals)
│   ├── layouts/              # AppLayout, AuthLayout, PublicLayout
│   ├── pages/                # Route pages (Dashboards, Complaints, Bookings, Events, Clubs, etc.)
│   ├── routes/               # ProtectedRoute, RoleRoute, PublicOnlyRoute, AppRoutes
│   ├── stores/               # Zustand authStore and uiStore
│   ├── types/                # Strict TypeScript interfaces matching backend DTOs
│   ├── utils/                # cn helper, formatters (date, time, relative, initials)
│   ├── App.tsx               # Root app with QueryClient, Toaster, Router
│   └── main.tsx              # React DOM entry point
├── nginx.conf                # Production SPA reverse proxy and asset cache
├── Dockerfile                # Multi-stage container build
└── vite.config.ts            # Path aliases, dev proxy, code-splitting
```

## 3. Technology Stack Rationale
- **React 19 & TypeScript**: Provides type safety, maintainability, and clean reactive UI.
- **Vite 8**: Rapid development server and optimized rollup bundling with route-level code splitting.
- **Tailwind CSS 3.4**: Consistent design tokens, dark mode, responsive utilities, and micro-animations without bloated runtime CSS.
- **TanStack Query v5**: Server state management with automated caching, background synchronization, refetching, and real-time query invalidation triggered by WebSocket events.
- **Zustand v5**: Lightweight client state management for JWT authentication session and responsive UI drawer toggles.
- **STOMP & SockJS**: Real-time bidirectional notification delivery and query cache synchronization with the Spring Boot backend.
