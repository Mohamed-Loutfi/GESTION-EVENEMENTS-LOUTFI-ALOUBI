package emsi.iir.gestionevents.model.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterDto {
    private String username;
    private String password;
    private String email;
    private String role; // Pour définir le rôle initial : "PARTICIPANT" ou "ORGANISATEUR"
}
