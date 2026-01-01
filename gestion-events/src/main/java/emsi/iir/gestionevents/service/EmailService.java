package emsi.iir.gestionevents.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {

    // JavaMailSender est l'interface fournie par Spring Mail pour envoyer des emails.
    private final JavaMailSender mailSender;

    /**
     * Envoie un email simple à l'utilisateur.
     */
    public void sendEmail(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();

        // L'adresse 'from' sera le spring.mail.username configuré.
        message.setFrom("event-service@votredomaine.com");
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);

        try {
            mailSender.send(message);
            System.out.println("Email envoyé avec succès à : " + to);
        } catch (Exception e) {
            System.err.println("Erreur lors de l'envoi de l'email à " + to + ": " + e.getMessage());
            // En production, il faudrait loguer cette erreur et potentiellement réessayer.
        }
    }
}