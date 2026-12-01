package sae.jpo_backend.dto.auth;

public record AuthResponse(
        String token,
        UserProfileResponse utilisateur
) {
}
