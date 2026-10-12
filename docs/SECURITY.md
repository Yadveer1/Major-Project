# CampusOS — Security Architecture & Hardening Guide

## 1. Overview & Threat Model
CampusOS handles sensitive educational records, student identities, facility operations, and administrative approvals. The platform implements a **zero-trust, defense-in-depth** security architecture enforcing strict identity verification, role-based authorization, rate limiting, and immutable audit logging.

---

## 2. Stateless JWT Authentication Architecture

### 2.1 Dual-Token Lifecycle Model
The platform adopts an enterprise dual-token model to balance security and user experience:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Frontend / Mobile App
    participant Auth as AuthController / Filter
    participant JWT as JwtTokenProvider
    participant DB as MySQL DB

    Client->>Auth: POST /api/v1/auth/login (email + password)
    Auth->>DB: Verify credentials (BCrypt 12)
    Auth->>JWT: Generate Access Token (1h)
    Auth->>DB: Generate & Store Refresh Token (7d, rotated)
    Auth-->>Client: Returns { accessToken, refreshToken }

    Note over Client,Auth: Authenticated Requests
    Client->>Auth: GET /api/v1/complaints (Bearer accessToken)
    Auth->>JWT: Validate signature & claims
    Auth-->>Client: 200 OK (Protected Data)

    Note over Client,Auth: Access Token Expiry & Rotation
    Client->>Auth: POST /api/v1/auth/refresh (refreshToken)
    Auth->>DB: Validate refresh token is active & unrevoked
    Auth->>DB: Revoke old refresh token (Token Rotation)
    Auth->>DB: Issue new refresh token
    Auth->>JWT: Issue new access token
    Auth-->>Client: Returns { new accessToken, new refreshToken }
```

### 2.2 Token Specifications
- **Access Token:**
  - Algorithm: HMAC-SHA256 (`HS256`) with a minimum 256-bit cryptographically secure key.
  - Expiry: 60 minutes (`3600000 ms`).
  - Claims: `sub` (User ID), `email`, `name`, `role`, `deptId`, `deptCode`, `permissions`.
  - Storage: In-memory client storage (recommended).
- **Refresh Token:**
  - Format: High-entropy cryptographic UUID hex string.
  - Expiry: 7 days (`604800000 ms`).
  - Database Persisted: Tracks client IP address, device User-Agent, creation time, and revocation flag.
  - Rotation: Every refresh request invalidates the old token and issues a new pair, detecting replay attacks.

---

## 3. Cryptographic Password Hashing
- Algorithm: **BCrypt** with work factor (strength) **12**.
- Automatically salted per user to protect against rainbow table attacks.
- Configured in Spring Security via `BCryptPasswordEncoder(12)`.

---

## 4. Role-Based Access Control (RBAC) Matrix

CampusOS enforces hierarchical Role-Based Access Control at both HTTP filter level and method-level using `@PreAuthorize`:

| Module / Operation | SUPER_ADMIN | ADMIN | HOD | FACULTY | STAFF | STUDENT |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **System Audit Logs** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **User Role Management** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Facility Creation** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Booking Approval** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Booking Request** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Complaint Assignment** | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| **Complaint Resolution** | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| **File Complaint** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Publish Campus Notice** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Issue Certificate** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Verify Certificate (Public)**| 🌐 Public | 🌐 Public | 🌐 Public | 🌐 Public | 🌐 Public | 🌐 Public |

---

## 5. Security Exception Handling
To prevent leaking server internals:
- `DelegatingAuthenticationEntryPoint`: Intercepts unauthenticated requests, returning standard `401 Unauthorized` with `errorCode: UNAUTHORIZED`.
- `CustomAccessDeniedHandler`: Intercepts insufficient privilege violations, returning standard `403 Forbidden` with `errorCode: ACCESS_DENIED`.

---

## 6. Input Validation & Protection Guards
1. **SQL Injection:** Spring Data JPA with parameterized JPQL and prepared statements completely eliminates SQL injection vectors.
2. **Cross-Site Scripting (XSS):** All user input is strictly validated via Jakarta Validation, rejecting malformed scripts.
3. **Directory Path Traversal:** File uploads sanitize filenames using `Path.normalize()` and reject any filenames containing `..` or relative directory separators.
4. **CORS Hardening:** Restricts allowed origins, headers, and HTTP verbs via `CorsConfigurationSource`.
