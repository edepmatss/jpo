package sae.jpo_backend.dto.auth;

import jakarta.validation.constraints.NotBlank;

public record Verify2faRequest(
        // Email (pour un participant) ou identifiant (pour un admin)
        @NotBlank(message = "L'email ou identifiant est obligatoire")
        String emailOuIdentifiant,

        @NotBlank(message = "Le code 2FA est obligatoire")
        String code,

        boolean seRappelerDeMoi
) {
}
