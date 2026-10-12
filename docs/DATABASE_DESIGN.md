# CampusOS — Database Schema & Data Modeling Specification

## 1. Overview & Engine Details
The CampusOS persistence layer is backed by **MySQL 8.0** with strict enterprise settings:
- **Default Character Set:** `utf8mb4`
- **Default Collation:** `utf8mb4_unicode_ci` (full multilingual & emoji support)
- **Storage Engine:** `InnoDB` (ACID compliance, row-level locking, foreign key constraints)
- **Migration Framework:** **Flyway** with forward-only versioned migrations (`V1__init_schema.sql`, `V2__seed_initial_data.sql`).

---

## 2. Table Catalog & Relationship Matrix

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : "has active sessions"
    USERS ||--o{ COMPLAINTS : "files"
    USERS ||--o{ FACILITY_BOOKINGS : "requests"
    USERS ||--o{ EVENT_REGISTRATIONS : "registers"
    USERS ||--o{ CERTIFICATES : "earns"
    USERS ||--o{ NOTIFICATIONS : "receives"
    
    DEPARTMENTS ||--o{ USERS : "employs / enrolls"
    DEPARTMENTS ||--o{ COMPLAINT_CATEGORIES : "handles"
    DEPARTMENTS ||--o{ SERVICE_TYPES : "provides"
    
    COMPLAINT_CATEGORIES ||--o{ COMPLAINTS : "classifies"
    COMPLAINTS ||--o{ COMPLAINT_TIMELINE : "tracks progression"
    COMPLAINTS ||--o{ COMPLAINT_COMMENTS : "contains"
    COMPLAINTS ||--o{ ESCALATIONS : "undergoes"
    
    FACILITIES ||--o{ FACILITY_BOOKINGS : "allocated for"
    
    CLUBS ||--o{ EVENTS : "organizes"
    EVENTS ||--o{ EVENT_REGISTRATIONS : "admits"
    EVENTS ||--o{ EVENT_ATTENDANCE : "records QR check-in"
    EVENTS ||--o{ CERTIFICATES : "issues"
```

---

## 3. Core Tables Specification

### 3.1 Security & User Identity
- **`roles`**: System roles (`SUPER_ADMIN`, `ADMIN`, `HOD`, `FACULTY`, `STAFF`, `CLUB_COORDINATOR`, `STUDENT`).
- **`permissions`**: Fine-grained privileges (`COMPLAINT_MANAGE`, `BOOKING_APPROVE`, etc.).
- **`role_permissions`**: Many-to-many join table.
- **`users`**: Master user identity records with BCrypt password hashes, status, and role bindings.
- **`student_profiles`**: Roll number, batch year, current semester, section.
- **`faculty_profiles`**: Designation, specialization, cabin location.
- **`staff_profiles`**: Designation, shift timings, work extension.
- **`refresh_tokens`**: Hashed token, client IP address, device user-agent, expiry, and revocation flags.
- **`password_reset_tokens`**: Cryptographic one-time tokens for secure password recovery.

### 3.2 Academic & Administrative Organization
- **`departments`**: Code, name, HOD user reference, location.
- **`service_types`**: Catalog of university services (ID Card, Bonafide, NOC) with default SLA hours.
- **`service_requests`**: Submissions with generated `REQ-2026-XXXXXX` references.
- **`service_timelines`**: State changes and internal processing notes.

### 3.3 Complaints & Automated SLA Management
- **`complaint_categories`**: Hierarchical category tree (Water, Electrical, IT/Network, Cleanliness, Security).
- **`sla_policies`**: Resolution targets mapped to priority (`CRITICAL: 4h`, `HIGH: 24h`, `MEDIUM: 48h`, `LOW: 72h`).
- **`escalation_rules`**: Escalation thresholds and target roles.
- **`complaints`**: Primary ticket record containing auto-generated `CMP-2026-XXXXXX`, status, classification confidence, priority, and computed SLA deadline.
- **`complaint_timelines`**: Immutable chronological history of state transitions.
- **`complaint_comments`**: Threaded feedback with support for internal staff notes.
- **`escalations`**: Hierarchical escalation audit records triggered on SLA breaches.

### 3.4 Facilities, Asset Management & Bookings
- **`facilities`**: Rooms, lecture halls, auditoriums, labs with capacity, projector/sound equipment flags.
- **`facility_bookings`**: Reservation slots with status (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`). Enforces non-overlapping time windows on the same facility date.

### 3.5 Student Organizations, Events & Credentials
- **`clubs`**: Registered university clubs and committees.
- **`club_members`**: Membership roster with club-level roles (President, Secretary, Member).
- **`events`**: Campus events with start/end time, capacity limits, and registration deadlines (`EVT-2026-XXXXXX`).
- **`event_registrations`**: Student sign-ups with capacity enforcement.
- **`event_attendance`**: Contactless QR check-in records storing verification token and scanner staff reference.
- **`certificates`**: Digital academic and extracurricular certificates (`CERT-2026-XXXXXX`) signed with SHA-256 tamper-proof verification hashes.

### 3.6 Communication & Operations
- **`notices`**: University notices with target audience segmentation (`ALL`, `STUDENTS`, `FACULTY`) and auto-expiration dates.
- **`notifications`**: User alerts with read status and notification channels (`SYSTEM`, `EMAIL`, `PUSH`).
- **`attachments`**: Metadata for uploaded media and files (original name, stored filename, mime type, size).
- **`audit_logs`**: Immutable, append-only log of every administrative and security mutation.
- **`system_sequences`**: Central row-level locked sequence generator ensuring non-colliding human-friendly identifiers.

---

## 4. Key Performance Indexes & Constraints
1. **Uniqueness:**
   - `users.email` (Unique)
   - `users.public_id` (Unique)
   - `complaints.complaint_number` (Unique)
   - `events.event_number` (Unique)
   - `certificates.certificate_number` (Unique)
   - `certificates.verification_hash` (Unique)
   - `(event_id, student_id)` on `event_registrations` (Composite Unique)
   - `(event_id, student_id)` on `event_attendance` (Composite Unique)
2. **Query Acceleration Indexes:**
   - `idx_comp_status_due` on `complaints(status, due_at, sla_status)` for fast SLA escalation queries.
   - `idx_comp_cat_loc` on `complaints(category_id, location, created_at)` for real-time duplicate detection.
   - `idx_booking_slot` on `facility_bookings(facility_id, booking_date, start_time, end_time, status)` for instantaneous conflict resolution.
   - `idx_audit_search` on `audit_logs(entity_type, action, actor, created_at)` for compliance audits.
