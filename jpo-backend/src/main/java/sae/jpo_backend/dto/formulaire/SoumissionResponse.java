package sae.jpo_backend.dto.formulaire;

import sae.jpo_backend.entity.Reponse;
import sae.jpo_backend.entity.Soumission;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SoumissionResponse(
        Long idSoumission,
        Long idFormulaire,
        Long idUtilisateur,
        String nomParticipant,
        String prenomParticipant,
        String emailParticipant,
        LocalDateTime dateSoumission,
        List<ReponseDetail> reponses
) {
    public record ReponseDetail(
            Long idReponse,
            Long idQuestion,
            String intituleQuestion,
            String valeurTexte,
            BigDecimal valeurNumerique,
            Long idChoix,
            String libelleChoix
    ) {
        public static ReponseDetail fromEntity(Reponse r) {
            return new ReponseDetail(
                    r.getIdReponse(),
                    r.getQuestion().getIdQuestion(),
                    r.getQuestion().getIntitule(),
                    r.getValeurTexte(),
                    r.getValeurNumerique(),
                    r.getChoix() != null ? r.getChoix().getIdChoix() : null,
                    r.getChoix() != null ? r.getChoix().getLibelle() : null
            );
        }
    }

    public static SoumissionResponse fromEntity(Soumission s, List<Reponse> reponses) {
        return new SoumissionResponse(
                s.getIdSoumission(),
                s.getFormulaire().getIdFormulaire(),
                s.getUtilisateur().getIdUtilisateur(),
                s.getUtilisateur().getNom(),
                s.getUtilisateur().getPrenom(),
                s.getUtilisateur().getEmail(),
                s.getDateSoumission(),
                reponses.stream().map(ReponseDetail::fromEntity).toList()
        );
    }
}