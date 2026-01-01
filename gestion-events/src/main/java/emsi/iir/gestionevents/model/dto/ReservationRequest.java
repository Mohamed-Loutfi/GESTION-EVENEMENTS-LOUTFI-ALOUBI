package emsi.iir.gestionevents.model.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationRequest {
    private Long eventId;
    private int requestedTickets;
    // Note: L'ID de l'utilisateur sera extrait du jeton JWT dans le contrôleur.
}