package sae.jpo_backend.dto.formulaire;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SoumissionRequest(
        @NotEmpty(message = "Au moins une réponse est requise")
        @Valid
        List<ReponseItemRequest> reponses
) {
}