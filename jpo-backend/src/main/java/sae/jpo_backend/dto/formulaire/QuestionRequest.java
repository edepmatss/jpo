package sae.jpo_backend.dto.formulaire;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import sae.jpo_backend.entity.enums.TypeQuestion;

import java.util.List;

public record QuestionRequest(
        @NotBlank(message = "L'intitulé de la question est obligatoire")
        String intitule,

        @NotNull(message = "Le type de question est obligatoire (CHOIX_UNIQUE, CHOIX_MULTIPLE, NOTE, TEXTE_LIBRE, OUI_NON)")
        TypeQuestion type,

        Integer ordre,
        Boolean obligatoire,

        // Optionnel : permet de créer directement les choix lors de l'ajout d'une question
        List<String> choixInitiaux
) {
}