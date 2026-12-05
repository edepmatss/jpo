package sae.jpo_backend.dto.contenu;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sae.jpo_backend.entity.enums.TypeRessource;

public record RessourceRequest(
        Long idFormation,

        @NotBlank(message = "Le titre de la ressource est obligatoire")
        @Size(max = 150, message = "Le titre ne doit pas dépasser 150 caractères")
        String titre,

        @NotNull(message = "Le type de ressource est obligatoire (IMAGE, VIDEO, PDF, LIEN, AUTRE)")
        TypeRessource type,

        @NotBlank(message = "L'URL de la ressource est obligatoire")
        String url,

        Boolean publie
) {
}
