package sae.jpo_backend.dto.formulaire;

import sae.jpo_backend.entity.enums.TypeQuestion;

import java.util.List;
import java.util.Map;

public record FormulaireResultatsResponse(
        Long idFormulaire,
        String titre,
        long totalSoumissions,
        List<QuestionStats> statsParQuestion
) {
    public record QuestionStats(
            Long idQuestion,
            String intitule,
            TypeQuestion type,
            Double noteMoyenne,
            Map<String, Long> repartitionChoix,
            List<String> reponsesTexte
    ) {
    }
}