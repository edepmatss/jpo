package sae.jpo_backend.dto.auth;

import jakarta.validation.constraints.NotBlank;

public record AdminLoginRequest(
        @NotBlank(message = "L'identifiant est obligatoire")
        String identifiant,

        @NotBlank(message = "Le mot de passe est obligatoire")
        String motDePasse
) {
}
