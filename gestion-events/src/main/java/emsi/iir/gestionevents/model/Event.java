package emsi.iir.gestionevents.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;

    // Le nom de l'organisateur (pour simplification, on peut juste stocker le nom/ID de l'utilisateur organisateur)
    private Long organizerId;

    private LocalDateTime date;
    private String location;
    private Double unitPrice;
    // Stock de tickets, point critique pour la logique de réservation
    private Integer ticketCapacity;

    // Le stock actuel (nombre de tickets encore disponibles)
    private Integer availableTickets;

    // Pour la gestion de la concurrence (Verrou Optimiste - très important !)
    // Si deux personnes tentent de mettre à jour l'événement en même temps, la version est incrémentée.
    @Version
    private Long version;
}