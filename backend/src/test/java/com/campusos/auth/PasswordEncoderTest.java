package com.campusos.auth;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertTrue;

class PasswordEncoderTest {

    @Test
    void testPasswordEncoding() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
        String rawPassword = "Password@123";
        String encoded = encoder.encode(rawPassword);
        System.out.println("BCRYPT_HASH_FOR_PASSWORD123: " + encoded);

        assertTrue(encoder.matches(rawPassword, encoded));
    }
}
