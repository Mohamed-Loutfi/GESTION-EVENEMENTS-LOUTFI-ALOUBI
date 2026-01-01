package emsi.iir.gestionevents.service;

import emsi.iir.gestionevents.model.*;
import emsi.iir.gestionevents.model.dto.TicketDto;
import emsi.iir.gestionevents.repository.*;
import emsi.iir.gestionevents.model.dto.ReservationRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
@RequiredArgsConstructor
public class ReservationService {

    private static final int MAX_TICKETS_PER_USER = 4;

    private final ReservationRepository reservationRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    // NOUVEAU : Injection du service d'email
    private final EmailService emailService;

    // ... Constructeur Lombok @RequiredArgsConstructor ...

    @Transactional // Transaction critique pour la création (statut PENDING)
    public Reservation createReservation(String username, ReservationRequest request) {

        // 1. Charger l'utilisateur et l'événement
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non authentifié."));

        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new RuntimeException("Événement non trouvé."));

        // VÉRIFIER QUE LE PRIX EST DÉFINI
        if (event.getUnitPrice() == null || event.getUnitPrice() <= 0) {
            throw new RuntimeException("Le prix de l'événement n'est pas défini ou est invalide.");
        }

        int requestedTickets = request.getRequestedTickets();

        // 2. Vérification de la disponibilité du stock (vérification préventive)
        if (event.getAvailableTickets() < requestedTickets) {
            throw new RuntimeException("Stock insuffisant. Reste: " + event.getAvailableTickets());
        }

        // 3. Vérification de la règle des 4 tickets par demandeur
        Integer ticketsAlreadyReserved = reservationRepository.countTotalTicketsByUserAndEvent(user.getId(), event.getId());
        ticketsAlreadyReserved = (ticketsAlreadyReserved == null) ? 0 : ticketsAlreadyReserved;

        if (ticketsAlreadyReserved + requestedTickets > MAX_TICKETS_PER_USER) {
            int remaining = MAX_TICKETS_PER_USER - ticketsAlreadyReserved;
            throw new RuntimeException("Limite atteinte. Vous ne pouvez réserver que " + remaining + " tickets supplémentaires.");
        }

        // 4. SUPPRESSION DE LA DÉCRÉMENTATION DU STOCK ICI. (Comme voulu)

        // 5. Création de la réservation (Status PENDING)
        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setEvent(event);
        reservation.setNumberOfTickets(requestedTickets);

        double calculatedTotal = requestedTickets * event.getUnitPrice();
        reservation.setTotalAmount(calculatedTotal);

        reservation.setStatus(ReservationStatus.PENDING); // Statut initial

        return reservationRepository.save(reservation);
    }

    // Simulation du processus de paiement
    @Transactional // Nouvelle transaction atomique pour la confirmation
    public Reservation processPayment(Long reservationId, boolean success) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new RuntimeException("Réservation non trouvée."));

        if (reservation.getStatus() == ReservationStatus.PAID) {
            throw new RuntimeException("Cette réservation est déjà payée.");
        }

        Event event = reservation.getEvent(); // Charger l'événement pour manipuler le stock

        if (success) {
            // --- LOGIQUE DE CONFIRMATION ---

            // 1. Double vérification du stock au moment du paiement (critique pour la concurrence)
            if (event.getAvailableTickets() < reservation.getNumberOfTickets()) {
                reservation.setStatus(ReservationStatus.FAILED);
                reservationRepository.save(reservation);
                throw new RuntimeException("Stock épuisé pendant le processus de paiement.");
            }

            // 2. Décrémentation du stock
            event.setAvailableTickets(event.getAvailableTickets() - reservation.getNumberOfTickets());
            eventRepository.save(event);

            // 3. Mise à jour du statut
            reservation.setStatus(ReservationStatus.PAID); // Statut final de confirmation

            // 4. Envoi de notification EMAIL (CORRIGÉ)
            // L'adresse de réception est désormais l'EMAIL de l'utilisateur
            String recipientEmail = reservation.getUser().getEmail();
            String eventName = event.getName();
            String subject = "Confirmation de Réservation : " + eventName;
            String body = String.format(
                    "Cher(ère) client(e),\n\nNous vous confirmons la réservation de vos tickets pour l'événement '%s'.\n" +
                            "Détails de la commande :\n" +
                            " - Tickets : %d\n" +
                            " - Montant total : %.2f €\n" +
                            " - Statut : CONFIRMÉ\n\n" +
                            "Merci d'utiliser nos services !",
                    eventName,
                    reservation.getNumberOfTickets(),
                    reservation.getTotalAmount()
            );

            // Envoyer l'email
            if (recipientEmail != null && !recipientEmail.isEmpty()) {
                emailService.sendEmail(recipientEmail, subject, body);
            }

            // Notification interne (si ce service est toujours utilisé)
            notificationService.sendNotification(reservation.getUser().getUsername(), "Paiement réussi pour " + reservation.getNumberOfTickets() + " tickets pour l'événement " + eventName + ".");


        } else {
            // --- LOGIQUE D'ÉCHEC ---
            reservation.setStatus(ReservationStatus.FAILED);
            notificationService.sendNotification(reservation.getUser().getUsername(), "Paiement échoué.");

            // Envoyer un email d'échec (facultatif mais recommandé)
            if (reservation.getUser().getEmail() != null && !reservation.getUser().getEmail().isEmpty()) {
                emailService.sendEmail(
                        reservation.getUser().getEmail(),
                        "Échec de Réservation",
                        "Malheureusement, votre paiement pour l'événement " + event.getName() + " a échoué. Veuillez réessayer."
                );
            }
        }

        return reservationRepository.save(reservation);
    }

    // Logique pour l'affichage des tickets (getTicketsByUsername)
    @Transactional(readOnly = true)
    public List<TicketDto> getTicketsByUsername(String username) {
        // ... (Logique inchangée) ...
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé."));

        // Trouver les réservations par UserID
        List<Reservation> reservations = reservationRepository.findByUserId(user.getId());

        // Mapper les entités Reservation vers les DTOs
        return reservations.stream()
                .map(this::convertToTicketDto)
                .collect(Collectors.toList());
    }

    private TicketDto convertToTicketDto(Reservation reservation) {
        // ... (Logique inchangée) ...
        return new TicketDto(
                reservation.getId(),
                reservation.getEvent().getName(),
                reservation.getEvent().getLocation(),
                reservation.getEvent().getDate(),
                reservation.getNumberOfTickets(),
                reservation.getTotalAmount(),
                reservation.getStatus()
        );
    }
}