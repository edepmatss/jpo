package sae.jpo_backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final URI BREVO_API_URI = URI.create("https://api.brevo.com/v3/smtp/email");

    private final JavaMailSender mailSender;
    private final String frontendUrl;
    private final String mailHost;
    private final String brevoApiKey;
    private final String senderEmail;
    private final String senderName;
    private final HttpClient httpClient;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.frontend-url}") String frontendUrl,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${app.mail.brevo-api-key:}") String brevoApiKey,
            @Value("${app.mail.sender-email:}") String senderEmail,
            @Value("${app.mail.sender-name:JPO MMI IUT de Meaux}") String senderName
    ) {
        this.mailSender = mailSenderProvider.getIfAvailable();
        this.frontendUrl = frontendUrl;
        this.mailHost = mailHost;
        this.brevoApiKey = brevoApiKey;
        this.senderEmail = senderEmail;
        this.senderName = senderName;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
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
        if (brevoApiKey != null && !brevoApiKey.isBlank() && senderEmail != null && !senderEmail.isBlank()) {
            sendViaBrevoApi(to, subject, body);
        } else if (mailSender != null && mailHost != null && !mailHost.isBlank()) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email envoyé via SMTP à {} ({})", to, subject);
        } else {
            log.info("============================================================");
            log.info("[MODE DEV - EMAIL NON ENVOYÉ] Destinataire : {}", to);
            log.info("Sujet : {}", subject);
            log.info("{}", devSummary);
            log.info("============================================================");
        }
    }

    private void sendViaBrevoApi(String to, String subject, String body) {
        String payload = """
                {
                  "sender": {"name": "%s", "email": "%s"},
                  "to": [{"email": "%s"}],
                  "subject": "%s",
                  "textContent": "%s"
                }
                """.formatted(
                jsonEscape(senderName),
                jsonEscape(senderEmail),
                jsonEscape(to),
                jsonEscape(subject),
                jsonEscape(body)
        );

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(BREVO_API_URI)
                    .timeout(Duration.ofSeconds(15))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("Email envoyé via Brevo API à {} ({})", to, subject);
            } else {
                log.error("Échec envoi Brevo API ({}): {}", response.statusCode(), response.body());
                throw new RuntimeException("Erreur lors de l'envoi de l'e-mail via Brevo (" + response.statusCode() + ")");
            }
        } catch (RuntimeException e) {
            throw e;
        } catch (Exception e) {
            log.error("Erreur réseau lors de l'envoi via Brevo API", e);
            throw new RuntimeException("Impossible d'envoyer l'e-mail via Brevo", e);
        }
    }

    private String jsonEscape(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\r", "")
                .replace("\n", "\\n");
    }
}
