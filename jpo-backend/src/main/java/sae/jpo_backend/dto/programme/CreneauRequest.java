package sae.jpo_backend.dto.programme;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalTime;

public record CreneauRequest(
        @Size(max = 100)
        String libelle,

        @NotNull(message = "L'heure de début est obligatoire")
        LocalTime heureDebut,

        @NotNull(message = "L'heure de fin est obligatoire")
        LocalTime heureFin,

        // Ignoré (forcé à null = illimité) pour une CONFERENCE ; 10 par défaut pour ATELIER / JEU_INTEGRATION
        @Positive(message = "La capacité maximale doit être strictement positive")
        Integer capaciteMax,

        Boolean actif
) {
}
