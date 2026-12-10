package sae.jpo_backend.dto.formulaire;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record FormulaireRequest(
        @NotNull(message = "L'identifiant de la JPO est obligatoire")
        Long idJpo,

        @NotBlank(message = "Le titre du formulaire est obligatoire")
        @Size(max = 150, message = "Le titre ne doit pas dépasser 150 caractères")
        String titre,

        Boolean actif,
        LocalDateTime dateOuverture,
        LocalDateTime dateFermeture
) {
}