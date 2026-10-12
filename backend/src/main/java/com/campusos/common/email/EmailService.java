package com.campusos.common.email;

public interface EmailService {
    void sendEmail(String to, String subject, String content);
    void sendPasswordResetEmail(String to, String resetToken);
    void sendNotificationEmail(String to, String title, String message);
}
