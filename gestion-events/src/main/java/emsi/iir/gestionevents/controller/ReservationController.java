package emsi.iir.gestionevents.controller;

import emsi.iir.gestionevents.model.Reservation;
import emsi.iir.gestionevents.model.dto.ReservationRequest;
import emsi.iir.gestionevents.model.dto.TicketDto;
import emsi.iir.gestionevents.service.ReservationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ReservationController {

    private final ReservationService reservationService;

    // ... Constructeur ...
    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/participant/tickets")
    public ResponseEntity<List<TicketDto>> getMyTickets(Authentication authentication) {
        // 1. Récupérer l'username à partir du JWT
        String username = authentication.getName();

        // 2. Appeler la logique métier
        List<TicketDto> tickets = reservationService.getTicketsByUsername(username);

        // 3. Retourner la liste des tickets (DTOs)
        return ResponseEntity.ok(tickets);
    }
    // Endpoint: POST /api/reservations - Créer une réservation (PARTICIPANT uniquement)
    @PreAuthorize("hasAuthority('PARTICIPANT')")
    @PostMapping("/reservations")
    public ResponseEntity<?> createReservation(@RequestBody ReservationRequest request, Authentication authentication) {
        try {
            // L'username est extrait du jeton JWT du demandeur
            String username = authentication.getName();
            Reservation newReservation = reservationService.createReservation(username, request);
            return new ResponseEntity<>(newReservation, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            // Retourner une erreur 400 pour les problèmes de stock ou de limite
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    // Endpoint: POST /api/reservations/{id}/pay - Simuler le paiement (PARTICIPANT)
    @PreAuthorize("hasAuthority('PARTICIPANT')")
    @PostMapping("/reservations/{id}/pay")
    public ResponseEntity<Reservation> processPayment(@PathVariable Long id, @RequestParam boolean success) {
        try {
            // Note: Dans un vrai projet, la simulation serait plus détaillée.
            Reservation paidReservation = reservationService.processPayment(id, success);
            return ResponseEntity.ok(paidReservation);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    // ... Autres endpoints (GET réservations de l'utilisateur, etc.) ...
}