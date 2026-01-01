package emsi.iir.gestionevents.repository;



import emsi.iir.gestionevents.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    // Méthode clé pour Spring Security
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
}