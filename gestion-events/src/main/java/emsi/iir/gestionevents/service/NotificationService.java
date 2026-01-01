package emsi.iir.gestionevents.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);

    public void sendNotification(String recipient, String message) {
        logger.info("--- [NOTIFICATION] Envoi Email/SMS à {} : {}", recipient, message);
        // Ici, vous intégreriez un client d'email (JavaMailSender) ou un service SMS (Twilio/API externe)
        // Pour l'instant, le log suffit comme preuve de l'implémentation du service.
    }
}
