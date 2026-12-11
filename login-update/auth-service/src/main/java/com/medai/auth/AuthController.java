
package com.medai.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record RegisterRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Email @Size(max = 190) String email,
            @NotBlank @Size(min = 8, max = 72) String password) {
    }

    public record LoginRequest(
            @NotBlank @Email @Size(max = 190) String email,
            @NotBlank String password) {
    }

    public record AuthResponse(
            Long id,
            String name,
            String email,
            String role,
            String token) {
    }

    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;

    public AuthController(
            UserRepository users,
            PasswordEncoder passwords,
            JwtEncoder jwtEncoder) {
        this.users = users;
        this.passwords = passwords;
        this.jwtEncoder = jwtEncoder;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(
            @Valid @RequestBody RegisterRequest body) {

        String email = normalizeEmail(body.email());

        if (users.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists.");
        }

        AppUser user = new AppUser();

        user.name = body.name().trim();
        user.email = email;
        user.passwordHash = passwords.encode(body.password());
        user.role = "PATIENT";

        return createSession(users.save(user));
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest body) {

        String email = normalizeEmail(body.email());

        AppUser user = users.findByEmail(email)
                .filter(candidate -> passwords.matches(
                        body.password(),
                        candidate.passwordHash))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Invalid email or password."));

        return createSession(user);
    }

    @GetMapping("/me")
    public Map<String, Object> currentUser(
            @AuthenticationPrincipal Jwt jwt) {

        return Map.of(
                "id", Long.valueOf(jwt.getClaimAsString("userId")),
                "name", jwt.getClaimAsString("name"),
                "email", jwt.getSubject(),
                "role", jwt.getClaimAsString("role"));
    }

    private AuthResponse createSession(AppUser user) {

        Instant now = Instant.now();

        String role = user.role == null
                ? "PATIENT"
                : user.role;

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("medai-auth")
                .subject(user.email)
                .issuedAt(now)
                .expiresAt(now.plusSeconds(3600))
                .claim("userId", user.id.toString())
                .claim("name", user.name)
                .claim("role", role)
                .claim("roles", List.of("ROLE_" + role))
                .build();

        JwsHeader header = JwsHeader
                .with(MacAlgorithm.HS256)
                .build();

        String token = jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)).getTokenValue();

        return new AuthResponse(
                user.id,
                user.name,
                user.email,
                role,
                token);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(
                java.util.Locale.ROOT);
    }
}
