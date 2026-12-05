package sae.jpo_backend.dto.contenu;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sae.jpo_backend.entity.enums.TypeEnseignement;

public record EnseignementRequest(
        @NotNull(message = "L'identifiant du parcours est obligatoire")
        Long idParcours,

        @NotBlank(message = "L'intitulé de l'enseignement est obligatoire")
        @Size(max = 150, message = "L'intitulé ne doit pas dépasser 150 caractères")
        String intitule,

        String description,

        @NotNull(message = "Le type d'enseignement est obligatoire (MATIERE, SAE, PROJET_TUTORE)")
        TypeEnseignement type,

        Integer ordre,
        Boolean publie
) {
}
