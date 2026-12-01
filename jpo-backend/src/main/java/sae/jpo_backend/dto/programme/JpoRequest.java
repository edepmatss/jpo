package sae.jpo_backend.dto.programme;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public record JpoRequest(
        @NotBlank(message = "Le titre de la JPO est obligatoire")
        @Size(max = 150)
        String titre,

        @NotNull(message = "La date de la JPO est obligatoire")
        LocalDate dateJpo,

        @NotNull(message = "L'heure de début est obligatoire")
        LocalTime heureDebut,

        @NotNull(message = "L'heure de fin est obligatoire")
        LocalTime heureFin,

        @Size(max = 150)
        String lieu,

        @Size(max = 255)
        String adresse,

        String description
) {
}
