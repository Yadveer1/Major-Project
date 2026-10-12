# CampusOS Routing Architecture & Route Hierarchy

## 1. Route Layouts Hierarchy
Routing is managed via React Router v7 with three distinct layout layers:

1. **`PublicLayout`**: Top navigation with institutional branding, capabilities links, and public verification CTA.
2. **`AuthLayout`**: Centered card container for login, registration, and password recovery.
3. **`AppLayout`**: Authenticated workspace layout wrapping the responsive Sidebar, TopNav, MobileDrawer, NotificationCenter, and WebSocketProvider.

## 2. Route Definition Matrix

### Public Routes
- `/`: Landing page with feature showcases and trust section
- `/verify-certificate/:certificateNumber`: Cryptographic public credential verification
- `/login`: Form for student, staff, and admin authentication (Guarded by `PublicOnlyRoute`)
- `/register`: Student registration with batch, roll number, and section validation
- `/forgot-password`: Account recovery request
- `/unauthorized`: 403 Forbidden access barrier
- `*`: 404 Not Found error recovery page

### Authenticated Workspace Routes (`/`)
- `/dashboard`: Dynamic role redirector (routes to `/student/dashboard`, `/staff/dashboard`, `/hod/dashboard`, or `/admin/dashboard`)
- `/profile`: User details, credentials overview, and password change

### Student Hub
- `/student/dashboard`: High-level counters, recent grievances, upcoming events, and quick shortcuts

### Staff Workdesk
- `/staff/dashboard`: Assigned grievances triage, priority queues, and service requests fulfillment

### Club Management
- `/club/dashboard`: Registered student organizations console

### HOD Operations
- `/hod/dashboard`: Department complaints, booking approvals, and SLA tracking

### Institutional Administration
- `/admin/dashboard`: Executive metrics from `/analytics/dashboard`
- `/admin/complaints`: Comprehensive institution-wide complaint triage
- `/admin/users`: User directory, role assignment, and account status controls
- `/admin/departments`: Academic departments management
- `/admin/analytics`: Recharts visualizations for complaints, SLAs, and participation trends
- `/admin/audit-logs`: Security telemetry and administrative audit trail

### Shared Operational Modules
- `/complaints`: Complaints listing with search, SLA badges, and pagination
- `/complaints/:id`: Complaint details with interactive timeline, comments, resolution note, and feedback
- `/requests`: Service requests catalog & student application registry
- `/requests/:id`: Service request status lifecycle & approval timeline
- `/facilities`: Campus venues catalog with equipment and capacity
- `/bookings`: Facility booking workflow with real-time conflict checking
- `/events`: Event discovery, filters, and registration
- `/events/:id`: Event guidelines, attendee list, and live QR attendance console
- `/certificates`: Student credentials wallet with printable certificates and verification links
- `/clubs`: Student societies directory
- `/clubs/:id`: Society overview, recruitment applications, and Kanban task board
- `/notices`: Institutional bulletin with pinned announcements
- `/lost-found`: Lost & found property registry with claims submission & verification
