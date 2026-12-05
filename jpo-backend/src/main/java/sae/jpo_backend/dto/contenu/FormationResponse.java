package sae.jpo_backend.dto.contenu;

import sae.jpo_backend.entity.Formation;

public record FormationResponse(
        Long idFormation,
        String intitule,
        String description,
        String objectifs,
        String competences,
        String duree,
        String conditionsAdmission,
        String debouches,
        String poursuiteEtudes,
        Boolean publie
) {
    public static FormationResponse fromEntity(Formation f) {
        return new FormationResponse(
                f.getIdFormation(),
                f.getIntitule(),
                f.getDescription(),
                f.getObjectifs(),
                f.getCompetences(),
                f.getDuree(),
                f.getConditionsAdmission(),
                f.getDebouches(),
                f.getPoursuiteEtudes(),
                f.getPublie()
        );
    }
}
