package sae.jpo_backend.dto.formulaire;

import sae.jpo_backend.entity.Formulaire;

import java.time.LocalDateTime;
import java.util.List;

public record FormulaireDetailResponse(
        Long idFormulaire,
        Long idJpo,
        String titre,
        Boolean actif,
        LocalDateTime dateOuverture,
        LocalDateTime dateFermeture,
        List<QuestionResponse> questions
) {
    public static FormulaireDetailResponse fromEntity(Formulaire f, List<QuestionResponse> questions) {
        return new FormulaireDetailResponse(
                f.getIdFormulaire(),
                f.getJpo().getIdJpo(),
                f.getTitre(),
                f.getActif(),
                f.getDateOuverture(),
                f.getDateFermeture(),
                questions
        );
    }
}