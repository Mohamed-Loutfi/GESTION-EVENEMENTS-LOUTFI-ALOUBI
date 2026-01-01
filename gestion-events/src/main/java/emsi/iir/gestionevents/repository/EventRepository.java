package emsi.iir.gestionevents.repository;
import emsi.iir.gestionevents.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {
    // Des méthodes de recherche spécifiques peuvent être ajoutées ici (ex: findByDateAfter)
}