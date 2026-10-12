package com.campusos.common.email;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class DevelopmentEmailService implements EmailService {

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${app.mail.from:noreply@campusos.internal}")
    private String mailFrom;

    @Override
    public void sendEmail(String to, String subject, String content) {
        log.info("[EMAIL DISPATCHED] From: <{}> To: <{}> | Subject: '{}' | Content: {}",
                mailFrom, to, subject, content);
    }

    @Override
    public void sendPasswordResetEmail(String to, String resetToken) {
        String resetUrl = "http://localhost:3000/reset-password?token=" + resetToken;
        log.info("[PASSWORD RESET EMAIL] To: <{}> | Token: {} | Reset Link: {}",
                to, resetToken, resetUrl);
    }

    @Override
    public void sendNotificationEmail(String to, String title, String message) {
        log.info("[NOTIFICATION EMAIL] To: <{}> | Title: '{}' | Message: {}",
                to, title, message);
    }
}
