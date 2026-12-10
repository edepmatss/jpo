package sae.jpo_backend.dto.formulaire;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChoixRequest(
        @NotBlank(message = "Le libellé du choix est obligatoire")
        @Size(max = 255, message = "Le libellé ne doit pas dépasser 255 caractères")
        String libelle,

        Integer ordre
) {
}