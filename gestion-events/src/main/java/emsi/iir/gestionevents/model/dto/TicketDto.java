package emsi.iir.gestionevents.model.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import emsi.iir.gestionevents.model.ReservationStatus;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketDto {
    private Long reservationId;
    private String eventName;
    private String eventLocation;
    private LocalDateTime eventDate;
    private int numberOfTickets;
    private double totalAmount;
    private ReservationStatus status; // PAID, PENDING, FAILED
}