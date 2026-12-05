package sae.jpo_backend.dto.contenu;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ParcoursRequest(
        @NotNull(message = "L'identifiant de la formation est obligatoire")
        Long idFormation,

        @NotBlank(message = "L'intitulé du parcours est obligatoire")
        @Size(max = 150, message = "L'intitulé ne doit pas dépasser 150 caractères")
        String intitule,

        String description,
        Boolean publie
) {
}
