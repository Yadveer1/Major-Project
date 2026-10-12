# CampusOS Backend — Architectural Blueprint & System Design

## 1. Architectural Style: Modular Monolith
CampusOS is engineered as a **production-grade modular monolith** using **Java 17** and **Spring Boot 3.3.4**. Rather than incurring the distributed-systems operational overhead and network latency of microservices prematurely, CampusOS encapsulates clear domain boundaries within a single cohesive deployment unit.

Each business domain is partitioned into its own self-contained module adhering to strict internal layering:
```
Controller (REST / WebSocket)
    │
    ▼
Service Layer (Business Logic & Transactions)
    │
    ▼
Repository Layer (Spring Data JPA / Locking)
    │
    ▼
Database (MySQL 8.0 / Flyway Migrations)
```

---

## 2. Domain Module Decomposition
The system comprises 15 distinct functional modules:

| Module | Core Responsibility | Concurrency & Data Strategy |
| :--- | :--- | :--- |
| **Auth** | Registration, credential validation, JWT token issuance, refresh rotation, revocation | Stateless JWT with cryptographically secure refresh token rotation |
| **User** | User accounts, polymorphic role profiles (Student, Faculty, Staff) | RBAC with 7 role types and granular permissions |
| **Department** | Academic and administrative organizational hierarchy | Soft reference and routing target |
| **Complaints** | Campus grievance ticketing, automated classification, duplicate detection | State machine progression with audit trail |
| **SLA & Escalation** | SLA policy tracking, automated time calculation, scheduled auto-escalation | Background scheduled task with idempotency guards |
| **Facilities** | Campus physical assets, rooms, halls, equipment tracking | Inventory management with status states |
| **Bookings** | Facility slot reservation and approval workflow | Concurrency-safe with pessimistic database write locking |
| **Clubs** | Student organizations, committee leadership, recruitments | Role-delegated governance |
| **Events** | Campus event lifecycle, capacity control | Pessimistic locking on registration capacity |
| **QR Attendance** | Contactless check-in at physical campus events | Cryptographically signed HMAC-SHA256 QR payloads |
| **Certificates** | Credential issuance and public credential verification | Tamper-proof SHA-256 hash generation, unauthenticated verification |
| **Service Requests** | Administrative services (ID cards, bonafide certificates, NOCs) | SLA-bound administrative processing |
| **Notices** | University bulletin board, priority broadcast | Audience targeting and cron auto-archival |
| **Notifications** | Real-time alerts and inbox management | Hybrid DB persistence + WebSocket STOMP live push |
| **Attachments** | Secure binary asset uploads and downloads | Whitelist validation, sanitized file naming, traversal protection |
| **Analytics & Audit** | Administrative intelligence, immutable event log | Resilient caching, async audit persistence with `REQUIRES_NEW` |

---

## 3. Layer Separation & Design Patterns
1. **Controller Layer:**
   - Stateless HTTP endpoints under `/api/v1/**`.
   - Strict validation via Jakarta Validation (`@Valid`, `@NotNull`, `@Size`, etc.).
   - Standardized envelope response via `ApiResponse<T>` and `ApiErrorResponse`.
2. **Service Layer:**
   - Encapsulates pure business logic and cross-entity workflows.
   - Declarative transaction boundaries (`@Transactional` with `readOnly = true` for queries).
   - Domain event publication and audit logging integration.
3. **Repository Layer:**
   - Extends Spring Data JPA `JpaRepository` and `JpaSpecificationExecutor`.
   - Optimized custom JPQL queries with index utilization.
   - Database-level pessimistic locking (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) on contentious resources.
4. **Sequence Generation Pattern:**
   - Dedicated database-backed sequence table (`system_sequences`) with row-level locks.
   - Formats human-friendly, auditable reference codes: `CMP-2026-000001`, `REQ-2026-000001`, `EVT-2026-000001`, `CERT-2026-000001`.

---

## 4. Concurrency & Data Integrity Strategy
- **Pessimistic Locking:** Critical transactional resources (e.g., facility slots during booking and event capacities during registration) acquire explicit `PESSIMISTIC_WRITE` locks within the active transaction. This prevents concurrent transactions from reading stale inventory and causing double bookings or capacity over-allocation.
- **Interval Overlap Arithmetic:** Facility booking conflicts are verified using the mathematical interval intersection theorem:
  $$\text{Overlap} \iff (\text{Existing.Start} < \text{Requested.End}) \land (\text{Existing.End} > \text{Requested.Start})$$
- **Audit Logging Isolation:** Audit log entries are dispatched asynchronously with `Propagation.REQUIRES_NEW`, ensuring that an audit record is committed independently and cannot be rolled back if an unrelated secondary event triggers.

---

## 5. Background Jobs & Idempotent Scheduling
CampusOS utilizes Spring's `@Scheduled` engine for automated background maintenance:
1. **SLA Breach & Escalation Monitor (`SlaService`):**
   - Polls every 60 seconds for complaints exceeding `dueAt` where `slaStatus != BREACHED`.
   - Idempotently increments escalation levels (Staff -> Coordinator -> HOD -> Admin).
   - Dispatches real-time WebSocket notifications to department heads.
2. **Notice Expiration Archival (`NoticeService`):**
   - Hourly background cron that transitions notices past `expiresAt` to `ARCHIVED`.
