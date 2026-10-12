package com.campusos.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI campusOsOpenAPI() {
        final String securitySchemeName = "Bearer Authentication";

        return new OpenAPI()
                .info(new Info()
                        .title("CampusOS — Unified Smart Campus Operations & Student Services Platform API")
                        .description("Production-grade modular monolithic backend API documentation for CampusOS. " +
                                "Provides complete campus management including Authentication, User Roles, Departments, " +
                                "Complaints, Smart Classification, SLA Tracking, Automatic Escalation, Facility Booking with Conflict Prevention, " +
                                "Events, Cryptographic QR Attendance, Clubs, Notices, WebSocket Notifications, Certificates, " +
                                "Lost & Found, Feedback, Analytics, and Auditing.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("CampusOS Engineering Team")
                                .email("engineering@campusos.internal"))
                        .license(new License()
                                .name("Educational & Institutional License")))
                .servers(List.of(
                        new Server().url("/").description("Default Server")
                ))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName, new SecurityScheme()
                                .name(securitySchemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Enter JWT access token with 'Bearer ' prefix (or paste token here).")));
    }
}
