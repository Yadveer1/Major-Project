# CampusOS — Authentication & Session Management Reference

## 1. Authentication Endpoints

### 1.1 Register Student (`POST /api/v1/auth/register`)
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "name": "Jane Student",
  "email": "jane.student@campusos.internal",
  "password": "Password@123",
  "phone": "+919876543210",
  "role": "STUDENT",
  "rollNumber": "2023CSE099",
  "batch": "2023-2027",
  "semester": 4,
  "section": "A"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Account registered successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "7c18a9bf31a64f33a7e58849b38031d27c18a9bf31a64f33a7e58849b38031d2",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
      "id": 15,
      "publicId": "usr-8a29e1...",
      "name": "Jane Student",
      "email": "jane.student@campusos.internal",
      "role": "STUDENT",
      "status": "ACTIVE"
    }
  },
  "timestamp": "2026-09-30T04:20:00.000Z"
}
```

---

### 1.2 User Login (`POST /api/v1/auth/login`)
- **Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "admin@campusos.internal",
  "password": "Password@123"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "d04e57863be2447aa9580b2a59a7a92ad04e57863be2447aa9580b2a59a7a92a",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
      "id": 2,
      "publicId": "usr-admin-001",
      "name": "Campus Administrator",
      "email": "admin@campusos.internal",
      "role": "ADMIN",
      "status": "ACTIVE"
    }
  }
}
```

---

### 1.3 Pre-Seeded Demonstration Accounts
All accounts in the initial seed dataset (`V2__seed_initial_data.sql`) are configured with default password:
```
Password@123
```

| Email | Role | Department | Primary Use Case |
| :--- | :--- | :--- | :--- |
| `superadmin@campusos.internal` | `SUPER_ADMIN` | Administration | Global system configuration & audits |
| `admin@campusos.internal` | `ADMIN` | Administration | Facility creation, user approvals |
| `hod.cse@campusos.internal` | `HOD` | Computer Science | Academic escalations & booking approvals |
| `faculty.cse@campusos.internal` | `FACULTY` | Computer Science | Bulletin notices & event creation |
| `staff.it@campusos.internal` | `STAFF` | IT Support | Complaint resolution & ticket assignment |
| `student1@campusos.internal` | `STUDENT` | Computer Science | Filing complaints & facility bookings |
| `student2@campusos.internal` | `STUDENT` | Mechanical Eng. | Event registration & certificates |

---

### 1.4 Decoded JWT Token Structure
```json
{
  "sub": "2",
  "iss": "campusos-platform",
  "iat": 1790742000,
  "exp": 1790745600,
  "publicId": "usr-admin-001",
  "email": "admin@campusos.internal",
  "name": "Campus Administrator",
  "role": "ADMIN",
  "deptId": 1,
  "deptCode": "ADMIN",
  "permissions": [
    "USER_READ", "USER_WRITE", "COMPLAINT_MANAGE", "BOOKING_APPROVE", "AUDIT_VIEW"
  ]
}
```
