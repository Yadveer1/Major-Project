package com.campusos.auth;

import com.campusos.common.email.DevelopmentEmailService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PasswordResetEmailTest {
    @Test
    void sendsResetLinkThroughConfiguredMailSender() {
        @SuppressWarnings("unchecked") ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
        JavaMailSender sender = mock(JavaMailSender.class);
        when(provider.getIfAvailable()).thenReturn(sender);
        DevelopmentEmailService service = new DevelopmentEmailService(provider);
        ReflectionTestUtils.setField(service, "mailEnabled", true);
        ReflectionTestUtils.setField(service, "mailFrom", "portal@example.com");
        ReflectionTestUtils.setField(service, "frontendUrl", "https://campus.example");
        service.sendPasswordResetEmail("student@example.com", "reset-token");
        var message = org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(sender).send(message.capture());
        assertEquals("student@example.com", message.getValue().getTo()[0]);
        assertTrue(message.getValue().getText().contains("https://campus.example/reset-password?token=reset-token"));
    }
}
