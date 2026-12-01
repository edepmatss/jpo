package sae.jpo_backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final String frontendUrl;
    private final String mailHost;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.frontend-url}") String frontendUrl,
            @Value("${spring.mail.host:}") String mailHost
    ) {
        this.mailSender = mailSenderProvider.getIfAvailable();
        this.frontendUrl = frontendUrl;
        this.mailHost = mailHost;
    }

    public void sendVerificationEmail(String toEmail, String prenom, String token) {
        String verifyLink = frontendUrl + "/verify-email?token=" + token;
        String subject = "JPO MMI IUT de Meaux — Vérifiez votre adresse email";
        String body = """
                Bonjour %s,

                Merci pour votre inscription à la Journée Portes Ouvertes MMI (30 janvier 2027).
                Cliquez sur le lien ci-dessous pour activer votre compte et recevoir votre QR Code :
                %s

                Ce lien est valable pendant 24 heures.
                """.formatted(prenom, verifyLink);

        sendOrLog(toEmail, subject, body, "TOKEN VERIF EMAIL = " + token + " | LIEN = " + verifyLink);
    }

    public void send2faCodeEmail(String toEmail, String prenom, String code) {
        String subject = "JPO MMI — Votre code de connexion (2FA)";
        String body = """
                Bonjour %s,

                Voici votre code de vérification à usage unique : %s
                Ce code est valable pendant 10 minutes.
                """.formatted(prenom, code);

        sendOrLog(toEmail, subject, body, "CODE 2FA = " + code);
    }

    private void sendOrLog(String to, String subject, String body, String devSummary) {
        if (mailSender != null && mailHost != null && !mailHost.isBlank()) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email envoyé à {} ({})", to, subject);
        } else {
            log.info("============================================================");
            log.info("[MODE DEV - EMAIL NON ENVOYÉ VIA SMTP] Destinataire : {}", to);
            log.info("Sujet : {}", subject);
            log.info("{}", devSummary);
            log.info("============================================================");
        }
    }
}
