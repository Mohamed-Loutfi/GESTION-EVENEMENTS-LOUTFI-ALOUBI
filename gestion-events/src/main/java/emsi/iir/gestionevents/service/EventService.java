package emsi.iir.gestionevents.service;

import emsi.iir.gestionevents.model.Event;
import emsi.iir.gestionevents.repository.EventRepository;
import emsi.iir.gestionevents.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@Transactional // Assure que toutes les opérations sur la DB sont atomiques
public class EventService {

    private final EventRepository eventRepository;
    private final ReservationRepository reservationRepository;

    public EventService(EventRepository eventRepository, ReservationRepository reservationRepository) {
        this.eventRepository = eventRepository;
        this.reservationRepository = reservationRepository;
    }

    // CREATE
    public Event createEvent(Event event) {
        // Initialiser le stock disponible à la capacité totale
        event.setAvailableTickets(event.getTicketCapacity());
        return eventRepository.save(event);
    }

    // READ ALL
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    // READ ONE
    public Optional<Event> getEventById(Long id) {
        return eventRepository.findById(id);
    }

    // UPDATE
    public Event updateEvent(Long id, Event updatedEvent) {
        return eventRepository.findById(id).map(event -> {
            event.setName(updatedEvent.getName());
            event.setDescription(updatedEvent.getDescription());
            event.setDate(updatedEvent.getDate());
            event.setLocation(updatedEvent.getLocation());

            // Logique de mise à jour de la capacité (plus complexe, mais simplifiée ici)
            // S'assurer que la nouvelle capacité est cohérente avec les réservations existantes.
            int capacityChange = updatedEvent.getTicketCapacity() - event.getTicketCapacity();
            if (capacityChange != 0) {
                event.setTicketCapacity(updatedEvent.getTicketCapacity());
                event.setAvailableTickets(event.getAvailableTickets() + capacityChange);
            }

            return eventRepository.save(event);
        }).orElseThrow(() -> new RuntimeException("Événement non trouvé avec l'ID: " + id));
    }

    // DELETE
    @Transactional
    public void deleteEvent(Long id) {
        // 1. Charger l'événement
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Événement non trouvé."));

        // 2. Vérification critique : Y a-t-il des réservations ?
        // Ajoutez cette méthode à votre ReservationRepository : int countByEventId(Long eventId);

        if (reservationRepository.countByEventId(id) > 0) {
            throw new RuntimeException("Impossible de supprimer l'événement : des réservations existent.");
        }

        // 3. Supprimer l'événement seulement si aucune réservation n'existe
        eventRepository.delete(event);
    }
}
