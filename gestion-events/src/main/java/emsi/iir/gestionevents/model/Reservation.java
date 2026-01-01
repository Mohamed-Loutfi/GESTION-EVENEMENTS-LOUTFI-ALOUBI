package emsi.iir.gestionevents.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "reservations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Lien vers l'événement réservé
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    // Lien vers le demandeur
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private int numberOfTickets;

    private double totalAmount; // Calculé par le système

    @Enumerated(EnumType.STRING)
    private ReservationStatus status = ReservationStatus.PENDING; // Statut initial

    private LocalDateTime reservationDate = LocalDateTime.now();

    // Verrou Optimiste pour éviter les conflits lors des mises à jour de statut
    @Version
    private Long version;
}