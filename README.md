# CampusOS: Unified Smart Campus Operations & Student Services Platform

[![Java](https://img.shields.io/badge/Java-17-orange.svg)](https://openjdk.org/projects/jdk/17/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.4-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue.svg)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-7.0-red.svg)](https://redis.io/)
[![Flyway](https://img.shields.io/badge/Flyway-Migrations-informational.svg)](https://flywaydb.org/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey.svg)](LICENSE)

CampusOS is a **production-grade modular monolithic backend** designed to unify student grievance redressal, intelligent SLA tracking, concurrency-safe facility bookings, contactless event check-in via QR codes, tamper-proof academic credentials, and campus communication under one robust API ecosystem.

> **Note on Project Scope:** This repository is strictly the **Backend API Platform** (Java 17 / Spring Boot 3). It exposes clean, documented RESTful endpoints and real-time WebSocket STOMP channels ready to be consumed by web and mobile frontends.

---

## 🏛 Architecture & Engineering Highlights

```
                            ┌──────────────────────────────────────────────────────────┐
                            │                    Client Applications                   │
                            │              (React / Mobile App / Postman)              │
                            └────────────────────────────┬─────────────────────────────┘
                                                         │
                                    HTTP / REST (/api/v1) │ WebSocket STOMP (/ws-campusos)
                                                         ▼
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                                 CampusOS Backend                                                     │
│                                                                                                                      │
│  ┌───────────────────────┐  ┌────────────────────────┐  ┌─────────────────────────┐  ┌────────────────────────────┐  │
│  │     Auth & Users      │  │    Complaints & SLA    │  │  Facilities & Bookings  │  │      Events & Clubs        │  │
│  │ (Stateless JWT / RBAC)│  │ (Smart Classifier/Cron)│  │   (Pessimistic Locks)   │  │   (Signed QR Attendance)   │  │
│  └───────────────────────┘  └────────────────────────┘  └─────────────────────────┘  └────────────────────────────┘  │
│  ┌───────────────────────┐  ┌────────────────────────┐  ┌─────────────────────────┐  ┌────────────────────────────┐  │
│  │     Certificates      │  │     Notices & News     │  │   Real-Time Push Alerts │  │   Analytics & Audit Logs   │  │
│  │ (Public SHA-256 Hash) │  │  (Audience Targeting)  │  │    (WebSocket Broker)   │  │  (Immutable Event Sourcing)│  │
│  └───────────────────────┘  └────────────────────────┘  └─────────────────────────┘  └────────────────────────────┘  │
│                                                                                                                      │
│  ┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                               Spring Data JPA Repositories & Sequence Generator                                │  │
│  └───────────────────────────────────────────────────────┬────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┼───────────────────────────────────────────────────────────┘
                                                           │
                                  ┌────────────────────────┴─────────────────────────┐
                                  │                                                  │
                                  ▼                                                  ▼
                     ┌─────────────────────────┐                        ┌─────────────────────────┐
                     │     MySQL 8.0 Engine    │                        │     Redis 7.0 Cache     │
                     │  (ACID / Flyway Schema) │                        │ (STOMP / Analytics TTL) │
                     └─────────────────────────┘                        └─────────────────────────┘
```

1. **Layered Modular Monolith:** Strict layer separation (`Controller -> Service -> Repository -> Database`) with zero cross-layer leakages.
2. **Stateless JWT Dual-Token Authentication:** 60-minute access tokens and 7-day database-tracked, rotated refresh tokens.
3. **Pessimistic Concurrency Locking:** Enforces `@Lock(LockModeType.PESSIMISTIC_WRITE)` and interval intersection arithmetic on facility reservations and event capacities to prevent race conditions and double bookings.
4. **Smart Complaint Classifier & SLA Auto-Escalation:** Deterministic keyword heuristic classification, duplicate ticket detection (7-day lookback + text overlap), and background cron jobs that evaluate SLA breaches and trigger hierarchical escalation.
5. **Contactless Event Attendance:** Dynamic, time-limited, cryptographically signed HMAC-SHA256 QR tokens with duplicate scan rejection.
6. **Public Credential Verification:** SHA-256 tamper-proof credential verification endpoint accessible publicly without authentication.
7. **Hybrid Notification Dispatch:** Simultaneous persistence in relational database and real-time push over WebSocket STOMP (`/ws-campusos`).
8. **Asynchronous Audit Trail:** High-security audit logging executed asynchronously with `Propagation.REQUIRES_NEW`.

---

## 🛠 Technology Stack

- **Core:** Java 17, Spring Boot 3.3.4
- **Security:** Spring Security 6, JJWT 0.12.6, BCrypt (strength 12)
- **Persistence:** Spring Data JPA, Hibernate ORM, MySQL 8.0
- **Database Migrations:** Flyway Core & Flyway MySQL
- **Caching & Broker:** Spring Data Redis, Lettuce, Redis 7.0
- **Real-Time:** Spring WebSocket, STOMP Messaging
- **Documentation:** Springdoc OpenAPI 2.6.0 (Swagger UI v3)
- **Containerization:** Docker multi-stage build, Docker Compose v2
- **Testing:** JUnit 5, Mockito, Spring Boot Test, H2 In-Memory Database (MySQL Mode)

---

## 🚀 Quick Start Guide

### Option A: Run with Docker Compose (Recommended)
Launch the entire system (MySQL 8.0, Redis 7.0, and Spring Boot Backend) with a single command:

```bash
# 1. Clone repository and navigate to root
cd "d:/Major Project"

# 2. Copy environment template
cp .env.example .env

# 3. Launch container stack
docker compose up -d --build

# 4. Follow application logs
docker compose logs -f backend
```
The application will be live at `http://localhost:8080`.

---

### Option B: Run Locally with Maven

#### Prerequisites:
- Java 17 JDK installed (`java -version`)
- Maven 3.9+ installed (`mvn -version`)
- MySQL running on port `3306` (database `campusos`)
- Redis running on port `6379`

```bash
cd backend
mvn clean spring-boot:run -Dspring-boot.run.profiles=dev
```

---

## 🧪 Test Suite Execution

CampusOS includes a comprehensive, hermetic unit and integration test suite executing against in-memory H2 database:

```bash
cd backend
mvn test
```
**Test Results: 36 Tests Run, 0 Failures, 0 Errors, 0 Skipped (100% Pass Rate).**

---

## 🔑 Demo User Accounts

The database is pre-seeded with demonstration accounts via Flyway (`V2__seed_initial_data.sql`).  
**Default Password for all demo accounts:** `Password@123`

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

## 📖 API Documentation & Postman

- **Swagger UI Interactive Console:**  
  [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **OpenAPI v3 JSON Specification:**  
  [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)
- **Actuator Health Probe:**  
  [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)
- **Postman Collection:**  
  Import `postman/CampusOS-Backend.postman_collection.json` and `postman/CampusOS-Local.postman_environment.json`.

---

## 📚 Detailed Documentation Index

For in-depth architectural and operational guides, consult the `docs/` directory:
- [Backend Architecture](docs/BACKEND_ARCHITECTURE.md)
- [Database Schema Design](docs/DATABASE_DESIGN.md)
- [REST & WebSocket API Design](docs/API_DESIGN.md)
- [Security & RBAC Matrix](docs/SECURITY.md)
- [Authentication Reference](docs/AUTHENTICATION.md)
- [Complaint & SLA Workflow](docs/COMPLAINT_WORKFLOW.md)
- [Facility Booking Workflow](docs/BOOKING_WORKFLOW.md)
- [Events & QR Attendance Workflow](docs/EVENT_WORKFLOW.md)
- [Real-Time Notification Architecture](docs/NOTIFICATION_ARCHITECTURE.md)
- [Deployment & DevOps Operations](docs/DEPLOYMENT.md)
- [Testing Strategy & Test Catalog](docs/TESTING.md)
- [Final Backend Verification Sign-Off](docs/FINAL_BACKEND_VERIFICATION.md)
