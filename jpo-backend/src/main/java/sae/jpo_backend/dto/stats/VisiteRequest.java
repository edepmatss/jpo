package sae.jpo_backend.dto.stats;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import sae.jpo_backend.entity.enums.CibleVisite;
import sae.jpo_backend.entity.enums.TypeAppareil;

public record VisiteRequest(
        @NotBlank(message = "L'identifiant visiteur (visitorId) est obligatoire")
        @Size(max = 100)
        String visitorId,

        @NotNull(message = "La cible est obligatoire (SITE ou VISITE_VIRTUELLE)")
        CibleVisite cible,

        TypeAppareil typeAppareil,

        // Optionnel : si null, la JPO courante est utilisée automatiquement
        Long idJpo
) {
}