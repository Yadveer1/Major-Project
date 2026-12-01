package com.campusos.common.email;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

@Slf4j
@Service
public class DevelopmentEmailService implements EmailService {

    private final ObjectProvider<JavaMailSender> mailSender;

    public DevelopmentEmailService(ObjectProvider<JavaMailSender> mailSender) {
        this.mailSender = mailSender;
    }

    @Value("${app.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${app.mail.from:noreply@campusos.internal}")
    private String mailFrom;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void sendEmail(String to, String subject, String content) {
        if (mailEnabled) {
            JavaMailSender sender = mailSender.getIfAvailable();
            if (sender == null) throw new IllegalStateException("Mail is enabled but no SMTP sender is configured");
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(content);
            sender.send(message);
            return;
        }
        log.info("[EMAIL DISPATCHED] From: <{}> To: <{}> | Subject: '{}' | Content: {}",
                mailFrom, to, subject, content);
    }

    @Override
    public void sendPasswordResetEmail(String to, String resetToken) {
        String resetUrl = frontendUrl.replaceAll("/+$", "") + "/reset-password?token=" + resetToken;
        sendEmail(to, "CampusOS password reset", "Use this link to reset your password: " + resetUrl + "\nThis link expires in one hour.");
    }

    @Override
    public void sendNotificationEmail(String to, String title, String message) {
        sendEmail(to, title, message);
    }
}
