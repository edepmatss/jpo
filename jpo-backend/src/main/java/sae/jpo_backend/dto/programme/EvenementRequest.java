package sae.jpo_backend.dto.programme;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sae.jpo_backend.entity.enums.TypeEvenement;

public record EvenementRequest(
        @NotBlank(message = "Le titre est obligatoire")
        @Size(max = 150)
        String titre,

        String description,

        @NotNull(message = "Le type d'événement est obligatoire")
        TypeEvenement type,

        @Size(max = 150)
        String intervenant,

        Boolean publie,

        Long idSalle,

        @NotNull(message = "L'identifiant de la JPO est obligatoire")
        Long idJpo
) {
}
