package emsi.iir.gestionevents.repository;

import emsi.iir.gestionevents.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    // Méthode personnalisée pour obtenir le nombre total de tickets réservés
    // (uniquement ceux qui ne sont pas annulés) par un utilisateur pour un événement.
    @Query("SELECT SUM(r.numberOfTickets) FROM Reservation r WHERE r.user.id = :userId AND r.event.id = :eventId AND r.status != 'CANCELED'")
    Integer countTotalTicketsByUserAndEvent(@Param("userId") Long userId, @Param("eventId") Long eventId);

    // Pour trouver les réservations d'un utilisateur donné
    List<Reservation> findByUserId(Long userId);
    int countByEventId(Long eventId);
}