package sae.jpo_backend.dto.contenu;

import sae.jpo_backend.entity.Formation;

import java.util.List;

public record FormationDetailResponse(
        Long idFormation,
        String intitule,
        String description,
        String objectifs,
        String competences,
        String duree,
        String conditionsAdmission,
        String debouches,
        String poursuiteEtudes,
        Boolean publie,
        List<ParcoursResponse> parcours,
        List<RessourceResponse> ressources
) {
    public static FormationDetailResponse fromEntity(
            Formation f,
            List<ParcoursResponse> parcours,
            List<RessourceResponse> ressources
    ) {
        return new FormationDetailResponse(
                f.getIdFormation(),
                f.getIntitule(),
                f.getDescription(),
                f.getObjectifs(),
                f.getCompetences(),
                f.getDuree(),
                f.getConditionsAdmission(),
                f.getDebouches(),
                f.getPoursuiteEtudes(),
                f.getPublie(),
                parcours,
                ressources
        );
    }
}
