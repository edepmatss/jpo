package sae.jpo_backend.dto.formulaire;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public record ReponseItemRequest(
        @NotNull(message = "L'identifiant de la question est obligatoire")
        Long idQuestion,

        String valeurTexte,
        BigDecimal valeurNumerique,
        Long idChoix,
        List<Long> idsChoix
) {
}