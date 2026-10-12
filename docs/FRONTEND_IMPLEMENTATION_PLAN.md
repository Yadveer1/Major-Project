# CampusOS Frontend — Architecture & Implementation Plan

## 1. System Overview & Vision
CampusOS is a production-grade Unified Smart Campus Operations and Student Services Platform.
The frontend is built using **React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Zustand, Axios, React Hook Form + Zod, Recharts, and STOMP/SockJS WebSocket**.

## 2. Target Roles & Experience Matrix
The platform provides role-tailored dashboards, dynamic navigations, action capabilities, and state workflows for:
1. **STUDENT**: Complaints tracking & feedback, Service Requests, Facility Browsing & Bookings, Event Registrations & QR, Club Directory & Applications, Digital Certificates, Notice Bulletin, Lost & Found with claims, Notifications.
2. **STAFF**: Assigned complaints triage & resolution, Service request fulfillment, Event attendance scanning via QR token, Profile.
3. **CLUB_COORDINATOR**: Club management, Member rosters, Recruitment drives & applicant decisions, Club tasks Kanban board, Event organizing.
4. **HOD**: Departmental complaints oversight, Service requests, Facilities and booking approvals, Department notices, Department analytics.
5. **ADMIN**: Institution-wide operations, User directory & role assignment, Department management, Complaint lifecycle management & SLA monitoring, Facility & maintenance control, Booking approvals, Event publishing, Notice bulletin, System analytics.
6. **SUPER_ADMIN**: Full administrative capabilities, Role-permission governance matrix, System settings, Security audit log telemetry.

## 3. Core Technical Architecture
- **API Communication**: Centralized Axios client (`src/api/client.ts`) with request interceptor for JWT injection, response interceptor for automated 401 handling, refresh token flow, and standardized error messaging.
- **Server State**: TanStack Query (`@tanstack/react-query`) with query keys, optimistic updates, cache invalidation, and background synchronization.
- **Real-Time Integration**: STOMP over SockJS (`/ws`), subscribing to user-targeted queue (`/user/queue/notifications`) and public topics (`/topic/broadcast`), integrated with QueryClient invalidation and Toast notifications.
- **Client State**: Zustand for session state, theme mode (dark/light), responsive sidebar collapse, and UI state.
- **Routing & Guards**: React Router v7 with `PublicRoute`, `ProtectedRoute`, and `RoleRoute` guarding `/student/*`, `/staff/*`, `/club/*`, `/hod/*`, `/admin/*`, plus public routes like `/login`, `/register`, `/verify-certificate/:certificateNumber`.
- **Design System & UI Tokens**: Tailwind CSS tailored with modern enterprise color palette (`brand`, `slate`, `emerald`, `amber`, `rose`), accessible typography, badges, modals, data tables, skeletons, forms, and charts.

## 4. Directory Structure
```
frontend/
├── src/
│   ├── api/          # Axios client & typed API service modules
│   ├── assets/       # Static branding & graphics
│   ├── components/   # Atomic & reusable design system components
│   │   ├── ui/       # Button, Input, Modal, Badge, Table, Card, Tabs, etc.
│   │   ├── layout/   # Sidebar, TopNav, Header, NotificationCenter
│   │   └── common/   # Skeletons, ErrorBoundary, EmptyState, QRScanner
│   ├── context/      # STOMP WebSocket provider
│   ├── features/     # Feature components (Complaints, Events, Bookings, etc.)
│   ├── hooks/        # Custom React & Query hooks
│   ├── layouts/      # AppLayout, AuthLayout, PublicLayout
│   ├── pages/        # Route page views
│   ├── stores/       # Zustand authStore & uiStore
│   ├── types/        # TypeScript interfaces matching backend DTOs
│   ├── utils/        # Formatters, SLA calculations, classNames
│   └── validators/   # Zod schemas for forms
```

## 5. Development Phases
- **Phase 1**: Project configuration, Tailwind CSS design tokens, base utilities, and reusable UI components.
- **Phase 2**: Centralized API client, JWT Auth store, Login, Register, Forgot Password, and Route Guards.
- **Phase 3**: Responsive Application Shell (Desktop Sidebar + Mobile Drawer, TopNav, Profile Menu, Notification dropdown).
- **Phase 4**: Student Core (Student Dashboard, Complaint raise/list/details/timeline, Service Requests, My Certificates).
- **Phase 5**: Facilities & Bookings (Facility cards/list, Real-time availability check, Booking request modal, My Bookings).
- **Phase 6**: Events & Certificates (Discovery, Event Details, Registration, Attendance QR generation/scan, Certificate verification).
- **Phase 7**: Clubs & Recruitments (Club Directory, Coordinator Dashboard, Recruitment Drives, Application review, Task board).
- **Phase 8**: Lost & Found, Notices & Feedback (Report Lost/Found, Claims submission, Notice board, Service feedback).
- **Phase 9**: Administration & Dashboards (Staff, HOD, Admin dashboards, User & Department management, Audit logs, Recharts Analytics).
- **Phase 10**: STOMP WebSocket real-time notifications with deep-link navigation and TanStack query cache invalidation.
- **Phase 11**: Production verification, build testing, and documentation.
