package com.campusos.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Unit Tests - JwtTokenProvider")
class JwtTokenProviderTest {

    private JwtTokenProvider jwtTokenProvider;
    private final String secret = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private final long accessExpirationMs = 3600000; // 1 hour
    private final String issuer = "campusos-test";

    @BeforeEach
    void setUp() {
        jwtTokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(jwtTokenProvider, "jwtSecret", secret);
        ReflectionTestUtils.setField(jwtTokenProvider, "jwtAccessExpirationMs", accessExpirationMs);
        ReflectionTestUtils.setField(jwtTokenProvider, "jwtIssuer", issuer);
        jwtTokenProvider.init();
    }

    private UserPrincipal createPrincipal(Long id, String email, String role) {
        return UserPrincipal.builder()
                .id(id)
                .publicId("usr-test-123")
                .name("Student User")
                .email(email)
                .role(role)
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_" + role)))
                .build();
    }

    @Test
    @DisplayName("Should generate valid access token with claims")
    void testGenerateAccessToken() {
        UserPrincipal principal = createPrincipal(100L, "student@campusos.internal", "STUDENT");
        String token = jwtTokenProvider.generateAccessToken(principal);

        assertNotNull(token);
        assertTrue(jwtTokenProvider.validateToken(token));
        assertEquals("student@campusos.internal", jwtTokenProvider.getEmailFromToken(token));
        assertEquals(100L, jwtTokenProvider.getUserIdFromToken(token));
    }

    @Test
    @DisplayName("Should generate secure random token for refresh/reset tokens")
    void testGenerateSecureRandomToken() {
        String randomToken = jwtTokenProvider.generateSecureRandomToken();
        assertNotNull(randomToken);
        assertTrue(randomToken.length() >= 64);
    }

    @Test
    @DisplayName("Should reject invalid or malformed token")
    void testValidateInvalidToken() {
        assertFalse(jwtTokenProvider.validateToken("invalid.jwt.token"));
        assertFalse(jwtTokenProvider.validateToken(""));
        assertFalse(jwtTokenProvider.validateToken(null));
    }

    @Test
    @DisplayName("Should reject token signed with different secret")
    void testTokenWithDifferentSecret() {
        JwtTokenProvider otherProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(otherProvider, "jwtSecret", "differentsecretkeydifferentsecretkeydifferentsecretkeydifferentsecretkey");
        ReflectionTestUtils.setField(otherProvider, "jwtAccessExpirationMs", accessExpirationMs);
        ReflectionTestUtils.setField(otherProvider, "jwtIssuer", issuer);
        otherProvider.init();

        UserPrincipal principal = createPrincipal(100L, "student@campusos.internal", "STUDENT");
        String token = otherProvider.generateAccessToken(principal);
        assertFalse(jwtTokenProvider.validateToken(token));
    }

    @Test
    @DisplayName("Should detect expired token")
    void testExpiredToken() {
        JwtTokenProvider shortLivedProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(shortLivedProvider, "jwtSecret", secret);
        ReflectionTestUtils.setField(shortLivedProvider, "jwtAccessExpirationMs", -1000L); // Already expired
        ReflectionTestUtils.setField(shortLivedProvider, "jwtIssuer", issuer);
        shortLivedProvider.init();

        UserPrincipal principal = createPrincipal(100L, "student@campusos.internal", "STUDENT");
        String expiredToken = shortLivedProvider.generateAccessToken(principal);
        assertFalse(jwtTokenProvider.validateToken(expiredToken));
    }
}
