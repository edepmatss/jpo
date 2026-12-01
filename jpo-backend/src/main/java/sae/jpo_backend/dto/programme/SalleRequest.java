package sae.jpo_backend.dto.programme;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SalleRequest(
        @NotBlank(message = "Le nom de la salle est obligatoire")
        @Size(max = 100)
        String nom,

        String description,

        @Size(max = 50)
        String etage,

        Boolean active
) {
}
