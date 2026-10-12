# CampusOS — Deployment & DevOps Operations Guide

## 1. Prerequisites
- **Java Development Kit (JDK):** Version 17 (Eclipse Temurin or OpenJDK recommended)
- **Build Tool:** Apache Maven 3.9+
- **Container Engine:** Docker 24+ and Docker Compose v2+
- **Relational Database (Local):** MySQL 8.0+
- **Cache Store (Local):** Redis 7.0+

---

## 2. Local Bare-Metal Development Execution

### 2.1 Start Local Dependencies
If running MySQL and Redis locally (or via lightweight Docker daemons):
```bash
# Start MySQL on port 3306
# Start Redis on port 6379
```

### 2.2 Configure Environment Variables
Copy `.env.example` to `.env` or set environment variables in your terminal/IDE:
```bash
cp .env.example .env
```

### 2.3 Build and Launch Backend
```bash
cd backend
mvn clean spring-boot:run -Dspring-boot.run.profiles=dev
```
The backend initializes database tables via Flyway (`V1__init_schema.sql` and `V2__seed_initial_data.sql`), starts the embedded Tomcat server on port `8080`, and connects to Redis.

---

## 3. Containerized Deployment with Docker Compose

To deploy the entire production stack (MySQL 8.0, Redis 7.0, and CampusOS Backend) with one command:

```bash
# 1. Build and launch all services in detached mode
docker compose up -d --build

# 2. View container logs
docker compose logs -f backend

# 3. Verify health of all services
docker compose ps
```

### 3.1 Service Health Probes
| Service | Container Name | Health Check Command | Port |
| :--- | :--- | :--- | :--- |
| **MySQL** | `campusos-mysql` | `mysqladmin ping -u root -pRootSecret@2026` | 3306 |
| **Redis** | `campusos-redis` | `redis-cli ping` | 6379 |
| **Backend** | `campusos-backend` | `curl -f http://localhost:8080/actuator/health` | 8080 |

---

## 4. Production Multi-Stage Dockerfile Architecture
The `backend/Dockerfile` uses a two-stage build for optimal image security and small footprint:
1. **Build Stage (`maven:3.9.6-eclipse-temurin-17`):** Downloads dependencies and compiles the fat JAR.
2. **Runtime Stage (`eclipse-temurin:17-jre-jammy`):**
   - Contains only the minimal Java 17 Runtime Environment.
   - Runs under an unprivileged system user (`campusos`).
   - Configures container-aware JVM flags (`-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0`).
   - Includes embedded healthcheck probe against Spring Boot Actuator.

---

## 5. Monitoring & Operational Endpoints
- **Health Check:** `GET http://localhost:8080/actuator/health`
- **Application Info:** `GET http://localhost:8080/actuator/info`
- **Metrics Catalog:** `GET http://localhost:8080/actuator/metrics`
- **Swagger UI Documentation:** `GET http://localhost:8080/swagger-ui.html`
- **OpenAPI v3 JSON Spec:** `GET http://localhost:8080/v3/api-docs`
