package com.example.streamflix.mail;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Async
    public void sendEmail(
            String to,
            String link
    ){
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Activation link");
        String body = "Hi,\n\n"
                + "Click the link below to activate your StreamFlix account:\n"
                + link + "\n\n"
                + "Best regards,\n"
                + "The StreamFlix Team";
        message.setText(body);

        mailSender.send(message);
    }
}
