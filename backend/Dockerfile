# ==========================================
# CampusOS Backend - Production Dockerfile
# Multi-stage build for minimal image footprint
# ==========================================

# --- Stage 1: Build & Package ---
FROM maven:3.9.6-eclipse-temurin-17 AS builder
WORKDIR /workspace

# Cache dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source and build jar (skip tests in container build, tests run in CI pipeline)
COPY src ./src
RUN mvn clean package -DskipTests -B

# --- Stage 2: Runtime Container ---
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app

# Install curl for container health check
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Create dedicated non-root application user
RUN groupadd -r campusos && useradd -r -g campusos -m -d /app campusos

# Create directory for local attachment uploads
RUN mkdir -p /app/uploads && chown -R campusos:campusos /app

# Copy artifact from build stage
COPY --from=builder /workspace/target/*.jar /app/campusos-backend.jar
RUN chown campusos:campusos /app/campusos-backend.jar

# Switch to non-root user
USER campusos:campusos

# Expose standard application port
EXPOSE 8080

# Configure JVM flags optimized for containers
ENV JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -XX:+ExitOnOutOfMemoryError -Djava.security.egd=file:/dev/./urandom"

# Healthcheck probe using Spring Boot Actuator
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/actuator/health || exit 1

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/campusos-backend.jar"]
