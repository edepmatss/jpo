package sae.jpo_backend.dto.contenu;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FormationRequest(
        @NotBlank(message = "L'intitulé de la formation est obligatoire")
        @Size(max = 150, message = "L'intitulé ne doit pas dépasser 150 caractères")
        String intitule,

        String description,
        String objectifs,
        String competences,

        @Size(max = 50, message = "La durée ne doit pas dépasser 50 caractères")
        String duree,

        String conditionsAdmission,
        String debouches,
        String poursuiteEtudes,
        Boolean publie
) {
}
