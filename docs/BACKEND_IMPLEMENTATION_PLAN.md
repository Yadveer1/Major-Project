# CampusOS Backend — Master Implementation Plan

**Project:** CampusOS — Unified Smart Campus Operations & Student Services Platform  
**Target:** Production-Grade Modular Monolithic Spring Boot Backend  
**Base API Namespace:** `/api/v1`  
**Execution Date:** 2026-09-29  

---

## 1. Architectural Philosophy & Principles
CampusOS Backend is designed as a **Modular Monolith** adhering to strict layered separation of concerns:
- **Presentation Layer (Controllers):** REST API endpoints under `/api/v1`, input validation using Jakarta Bean Validation, standardized `ApiResponse<T>` and `ApiErrorResponse`.
- **Application & Service Layer:** Core business logic, domain services, orchestration, transaction boundaries (`@Transactional`), idempotency guarantees, security authorization checks (`@PreAuthorize`).
- **Domain & Persistence Layer:** Spring Data JPA repositories, Hibernate entities with clean table mappings, database indexes, optimistic/pessimistic locking where concurrency is critical (facility booking, event capacity), Flyway migrations.
- **Cross-Cutting Concerns:** Spring Security 6 with JWT (stateless access token + persisted refresh token rotation), global `@RestControllerAdvice` error handling, Actuator metrics & health check, Redis caching, WebSocket STOMP messaging, asynchronous event publishing.

---

## 2. Directory & Package Structure

```text
d:/Major Project/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/campusos/
│   │   │   │   ├── CampusOsApplication.java
│   │   │   │   ├── config/             # Security, WebMvc, Swagger, WebSocket, Redis, Storage config
│   │   │   │   ├── security/           # JWT filters, UserDetailsService, TokenProvider, CustomAuthenticationEntryPoint
│   │   │   │   ├── common/             # ApiResponse, ApiErrorResponse, GlobalExceptionHandler, BaseEntity, SequenceGenerator
│   │   │   │   ├── auth/               # Register, Login, Refresh, PasswordReset, AuthController, AuthService
│   │   │   │   ├── user/               # User, Role, Permission, Profiles, UserController, UserService
│   │   │   │   ├── department/         # Department entity, DTOs, DepartmentController, DepartmentService
│   │   │   │   ├── service_request/    # ServiceRequest, ServiceType, Timeline, Assignment, ServiceRequestController
│   │   │   │   ├── complaint/          # Complaint, Category, Timeline, Comment, ClassificationService, DuplicateService, SlaService
│   │   │   │   ├── sla/                # SlaPolicy, EscalationRule, Escalation, SlaMonitoringScheduler
│   │   │   │   ├── facility/           # Facility, FacilityBooking, ConflictDetectionService, BookingController
│   │   │   │   ├── event/              # Event, EventRegistration, EventAttendance, QrAttendanceService, EventController
│   │   │   │   ├── club/               # Club, ClubMember, ClubRecruitment, ClubApplication, ClubTask, ClubController
│   │   │   │   ├── notice/             # Notice, NoticeTargetAudience, NoticeController, NoticeService
│   │   │   │   ├── notification/       # Notification, NotificationService, WebSocketNotificationPublisher, NotificationController
│   │   │   │   ├── certificate/        # Certificate, CertificateTemplate, VerificationController, CertificateService
│   │   │   │   ├── lostfound/          # LostFoundItem, LostFoundClaim, LostFoundController, LostFoundService
│   │   │   │   ├── feedback/           # Feedback entity, FeedbackController, FeedbackService
│   │   │   │   ├── analytics/          # AnalyticsController, ComplaintAnalyticsService, EventAnalyticsService, FacilityAnalyticsService
│   │   │   │   ├── audit/              # AuditLog, AuditLogService, AuditEventAspect
│   │   │   │   └── attachment/         # Attachment, StorageService, LocalStorageService, AttachmentController
│   │   │   └── resources/
│   │   │       ├── application.yml
│   │   │       ├── application-dev.yml
│   │   │       ├── application-test.yml
│   │   │       ├── application-prod.yml
│   │   │       └── db/migration/
│   │   │           ├── V1__init_schema.sql
│   │   │           └── V2__seed_initial_data.sql
│   │   └── test/
│   │       ├── java/com/campusos/
│   │       │   ├── auth/               # Auth integration tests
│   │       │   ├── complaint/          # Complaint & Classification & SLA tests
│   │       │   ├── facility/           # Booking conflict concurrency tests
│   │       │   ├── event/              # Registration & QR attendance tests
│   │       │   ├── certificate/        # Certificate public verification tests
│   │       │   └── security/           # RBAC & Forbidden tests
│   │       └── resources/
│   │           └── application-test.yml
│   ├── pom.xml
│   └── Dockerfile
├── docs/
│   ├── BACKEND_IMPLEMENTATION_PLAN.md
│   ├── BACKEND_ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DESIGN.md
│   ├── SECURITY.md
│   ├── AUTHENTICATION.md
│   ├── COMPLAINT_WORKFLOW.md
│   ├── BOOKING_WORKFLOW.md
│   ├── EVENT_WORKFLOW.md
│   ├── NOTIFICATION_ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── TESTING.md
│   └── FINAL_BACKEND_VERIFICATION.md
├── postman/
│   └── CampusOS-Backend.postman_collection.json
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 3. Phased Implementation Roadmap

### Phase 1: Project Scaffolding & Foundations
- Create `backend/pom.xml` with Spring Boot 3.3+, Spring Data JPA, Spring Security, Flyway, MySQL, Redis, WebSocket, OpenAPI, Lombok, Validation, Actuator, JUnit 5, H2 for testing.
- Configure `application.yml`, `application-dev.yml`, `application-test.yml`.
- Standard API responses (`ApiResponse<T>`, `ApiErrorResponse`).
- Centralized exception hierarchy (`ResourceNotFoundException`, `ConflictException`, `BadRequestException`, `ForbiddenException`, `BookingConflictException`, etc.) and `@RestControllerAdvice`.
- `BaseEntity` with audit columns (`createdAt`, `updatedAt`, `createdBy`, `updatedBy`).
- Atomic business sequence generator for `CMP-2026-XXXXXX`, `REQ-2026-XXXXXX`, `EVT-2026-XXXXXX`, `CERT-2026-XXXXXX`.

### Phase 2: Security & Identity Management
- Entity models: `User`, `Role`, `Permission`, `UserStatus`, `RefreshToken`, `PasswordResetToken`.
- Profiles: `StudentProfile`, `FacultyProfile`, `StaffProfile`.
- Repositories & Services for Auth and User management.
- JWT Service: Access Token generation/validation, claims extraction (userId, roles, permissions).
- Refresh Token Service: SHA-256 token hashing, expiration, revocation, rotation strategy.
- Spring Security 6 filter chain: stateless session, `JwtAuthenticationFilter`, `DelegatingAuthenticationEntryPoint`, `AccessDeniedHandlerImpl`.
- Method-level security (`@EnableMethodSecurity`).
- Endpoints: Register, Login, Refresh, Logout, Forgot Password, Reset Password, Get Current User (`/api/v1/auth/me`).

### Phase 3: Core Campus Services (Departments, Service Requests, Complaints & SLAs)
- **Department Module:** CRUD, status toggling, repository projections.
- **Service Request Module:** `ServiceType`, `ServiceRequest`, `ServiceAssignment`, `ServiceTimeline`, status transition validation.
- **Complaint Module:**
  - `Complaint`, `ComplaintCategory`, `ComplaintAssignment`, `ComplaintTimeline`, `ComplaintComment`.
  - Deterministic `ComplaintClassificationService` analyzing keywords & context (Wi-Fi, water leakage, broken projector, etc.) suggesting category, department, priority with confidence scores.
  - Deterministic `DuplicateComplaintDetectionService` checking category, location, and recent time window.
  - Configurable `SlaPolicy` (CRITICAL: 4h, HIGH: 24h, MEDIUM: 48h, LOW: 72h).
  - `SlaMonitoringScheduler` running periodic scans, detecting breaches, triggering auto-escalation (`STAFF` -> `COORDINATOR` -> `HOD` -> `ADMIN`) idempotently.

### Phase 4: Facility & Facility Booking (Concurrency & Conflict Prevention)
- `Facility` entity (types: `CLASSROOM`, `LABORATORY`, `SEMINAR_HALL`, `AUDITORIUM`, etc.).
- `FacilityBooking` entity with strict date and time range constraints.
- Overlap conflict validation in service layer and database query: `(requestedStart < existingEnd) AND (requestedEnd > existingStart)`.
- Concurrency protection using transactional locking to prevent double-booking.
- Booking approval and cancellation workflow.

### Phase 5: Events, Club Ecosystem & QR Attendance
- **Club Module:** `Club`, `ClubMember` (roles: `COORDINATOR`, `CORE_MEMBER`, `MEMBER`), `ClubRecruitment`, `ClubApplication` (status: `APPLIED`, `SHORTLISTED`, `SELECTED`, `REJECTED`), `ClubTask` (Kanban statuses).
- **Event Module:** `Event` (`EVT-2026-XXXXXX`), capacity tracking, registration deadline, approval workflow.
- **Event Registration:** Concurrency-safe registration preventing overbooking beyond capacity; duplicate registration prevention.
- **QR Attendance:** Secure token generation (signed HMAC / JWT payload), scanner endpoint `/api/v1/events/{id}/attendance/scan`, marking single-use attendance.

### Phase 6: Communication (Notices, Notifications & WebSocket)
- **Notice Module:** Targeting audience (`ALL`, `DEPARTMENT`, `FACULTY`, `STAFF`, `CLUB`), publishing and expiry handling.
- **Notification Module:** Persistent database notifications + WebSocket STOMP messaging via `/user/queue/notifications`.
- **Email Service Abstraction:** `EmailService` interface with `MockEmailService` (console/dev logging) and SMTP capability.

### Phase 7: Certificates, Lost & Found, Feedback, Attachments
- **Certificates:** `Certificate` entity (`CERT-2026-XXXXXX`), issuance service, and public safe verification endpoint `GET /api/v1/certificates/verify/{certificateNumber}`.
- **Lost & Found:** `LostFoundItem`, `LostFoundClaim`, claim verification and handover workflow.
- **Feedback:** Star rating & comments linked to complaints, requests, or events with one-per-user constraint.
- **Attachment Storage:** `StorageService` interface, `LocalStorageService` with path traversal protection, MIME-type and size validation.

### Phase 8: Analytics, Auditing & Caching
- **Audit Logging:** Immutable `AuditLog` records for critical actions (Login, Role change, Complaint status, Booking approval, Certificate issuance).
- **Analytics Services:** Aggregations for Complaints, Events, Facilities, and Departments.
- **Redis Integration:** Caching for notices, public verification, and dashboard analytics with proper cache invalidation.

### Phase 9: Database Migrations & Safe Development Seed Data
- `V1__init_schema.sql`: Complete DDL with foreign keys, indexes, and unique constraints.
- `V2__seed_initial_data.sql`: Seed data for Roles, Permissions, Departments, Demo Accounts (`admin@campusos.internal`, `hod.cse@campusos.internal`, `faculty@campusos.internal`, `staff.maintenance@campusos.internal`, `club.coordinator@campusos.internal`, `student@campusos.internal`), Complaint Categories, SLA Policies, Facilities, Clubs, Events.

### Phase 10: Testing Suite & Quality Assurance
- Unit tests: JWT provider, SLA calculator, Smart Classifier, Booking conflict detector, QR validator.
- Integration tests with MockMvc and H2: Auth flows, Complaint lifecycle, Booking conflict rejection, Event registration capacity limit, Certificate verification.
- Security tests: Role checks, unauthorized 401, forbidden 403.

### Phase 11: Dockerization, Postman & Comprehensive Documentation
- `Dockerfile` multi-stage build for Spring Boot application.
- `docker-compose.yml` orchestrating `campusos-backend`, `mysql`, `redis`.
- `.env.example` with documented environment configurations.
- Complete Postman collection with 15 folders and environment setup.
- Complete documentation suite in `docs/` and root `README.md`.
- Final verification report `docs/FINAL_BACKEND_VERIFICATION.md`.
