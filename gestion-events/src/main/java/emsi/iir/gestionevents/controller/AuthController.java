package emsi.iir.gestionevents.controller;
import emsi.iir.gestionevents.model.dto.AuthResponse;
import emsi.iir.gestionevents.model.dto.LoginDto;
import emsi.iir.gestionevents.model.dto.RegisterDto;
import emsi.iir.gestionevents.model.User;
import emsi.iir.gestionevents.repository.UserRepository;
import emsi.iir.gestionevents.security.JwtTokenProvider;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(AuthenticationManager authenticationManager,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    // Endpoint: POST /api/auth/register
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterDto registerDto) {
        if (userRepository.findByUsername(registerDto.getUsername()).isPresent()) {
            return new ResponseEntity<>("Username déjà utilisé!", HttpStatus.BAD_REQUEST);
        }
        if (userRepository.findByEmail(registerDto.getEmail()).isPresent()) {
            return new ResponseEntity<>("Email déjà utilisé!", HttpStatus.BAD_REQUEST);
        }

        User user = new User();
        user.setUsername(registerDto.getUsername());
        user.setEmail(registerDto.getEmail());
        // Hacher le mot de passe !
        user.setPassword(passwordEncoder.encode(registerDto.getPassword()));

        // Simplement, assignons le rôle demandé (dans un vrai projet, ce serait plus strict)
        // Assurez-vous que les rôles sont en majuscules (convention Spring Security)
        Set<String> roles = Collections.singleton(registerDto.getRole().toUpperCase());
        user.setRoles(roles);

        userRepository.save(user);

        return new ResponseEntity<>("Inscription réussie!", HttpStatus.CREATED);
    }

    // Endpoint: POST /api/auth/login
    // Dans AuthController.java, méthode authenticateUser
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> authenticateUser(@RequestBody LoginDto loginDto) {
        // ... (Authentification) ...
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginDto.getUsername(), loginDto.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = tokenProvider.generateToken(authentication);

        // 1. Récupérer les rôles de l'utilisateur
        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        // 2. Créer et retourner la réponse structurée (token + rôles)
        AuthResponse response = new AuthResponse(token, authentication.getName(), roles);

        return ResponseEntity.ok(response); // <-- Renvoie l'objet structuré
    }
}