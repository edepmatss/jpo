package sae.jpo_backend.dto.avis;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CommentaireRequest(
        @NotNull(message = "L'identifiant de l'événement est obligatoire")
        Long idEvenement,

        @NotBlank(message = "Le contenu du commentaire est obligatoire")
        @Size(max = 2000, message = "Le commentaire ne doit pas dépasser 2000 caractères")
        String contenu,

        @Min(value = 1, message = "La note minimale est 1")
        @Max(value = 5, message = "La note maximale est 5")
        Short note
) {
}