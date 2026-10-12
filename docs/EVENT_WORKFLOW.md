# CampusOS — Campus Events, QR Attendance & Certificate Verification

## 1. Event Lifecycle & Capacity Controls

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Organizer drafts event
    DRAFT --> PUBLISHED: Event published to campus
    PUBLISHED --> ONGOING: Event date & start time reached
    ONGOING --> COMPLETED: Event concludes
    PUBLISHED --> CANCELLED: Event cancelled by organizer
```

### 1.1 Concurrency-Safe Registration
When students register for high-profile campus events (e.g. workshops or hackathons with capped seating):
1. The event row is locked exclusively: `eventRepository.findByIdForUpdate(eventId)`.
2. The system checks:
   - Registration deadline has not passed (`registrationDeadline > now`).
   - Active registrations count is strictly below capacity (`registeredCount < capacity`).
   - The student has not already registered (`existsByEventIdAndStudentId`).
3. Registers the student, increments `registeredCount`, and saves within the transaction.

---

## 2. Contactless QR Attendance System

### 2.1 Cryptographic Token Generation
To prevent students from screenshotting or sharing static QR codes, the campus staff scanner generates a dynamic, time-limited QR token payload:
- **Algorithm:** HMAC-SHA256 (`HS256`) signed with system JWT secret.
- **Validity:** 30 minutes.
- **Payload Claims:**
  - `sub`: Event ID
  - `purpose`: `"EVENT_ATTENDANCE"`
  - `eventNumber`: `EVT-2026-000001`
  - `nonce`: Random UUID to ensure token uniqueness per generation.

### 2.2 Attendance Verification Protocol
When a staff member scans a student's badge or QR token:
1. **Cryptographic Integrity:** Verifies HMAC-SHA256 signature and validates expiration date.
2. **Event Target Match:** Ensures the QR payload matches the active event ID.
3. **Registration Check:** Asserts the student is actively registered for the event.
4. **Duplicate Prevention:** Asserts the student has not already been marked present for this event.
5. **Audit Record:** Creates `EventAttendance` with timestamp, `AttendanceStatus.PRESENT`, and foreign key reference to the scanning staff member.

---

## 3. Tamper-Proof Certificate System

### 3.1 Certificate Issuance
Following event completion, organizers or administrators issue digital credentials:
1. Generates unique sequence reference: `CERT-2026-000001`.
2. Constructs cryptographic raw signature:
   $$\text{Signature} = \text{CERT\_NO} \parallel \text{STUDENT\_ID} \parallel \text{EVENT\_ID} \parallel \text{DATE}$$
3. Computes SHA-256 hexadecimal hash:
   $$\text{VerificationHash} = \text{SHA-256}(\text{Signature})$$
4. Persists the certificate with type (`PARTICIPATION`, `WINNER`, `RUNNER_UP`, `VOLUNTEER`, `COORDINATOR`, `ORGANIZER`).

### 3.2 Public Unauthenticated Verification
Employers, recruiters, and academic institutions can verify credentials without logging in:
- **Endpoint:** `GET /api/v1/certificates/verify/{certificateNumber}`
- **Security:** Publicly accessible (exempted in `SecurityConfig`).
- **Response:** Returns recipient name, event title, issue date, credential type, institution name, and authenticity status (`VALID_AUTHENTIC_CREDENTIAL`), protecting private student data (no passwords, emails, or phone numbers exposed).
