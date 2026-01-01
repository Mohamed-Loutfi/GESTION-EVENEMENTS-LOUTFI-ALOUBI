package emsi.iir.gestionevents.model.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

// Utilisation de Lombok pour simplifier le code
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginDto {
    private String username;
    private String password;
    // Pas d'ID, pas de relations JPA, juste les données nécessaires à l'API.
}
