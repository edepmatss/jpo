package sae.jpo_backend.dto.formulaire;

import sae.jpo_backend.entity.Question;
import sae.jpo_backend.entity.enums.TypeQuestion;

import java.util.List;

public record QuestionResponse(
        Long idQuestion,
        String intitule,
        TypeQuestion type,
        Integer ordre,
        Boolean obligatoire,
        List<ChoixResponse> choix
) {
    public static QuestionResponse fromEntity(Question q, List<ChoixResponse> choix) {
        return new QuestionResponse(
                q.getIdQuestion(),
                q.getIntitule(),
                q.getType(),
                q.getOrdre(),
                q.getObligatoire(),
                choix
        );
    }
}