package sae.jpo_backend.dto.contenu;

import sae.jpo_backend.entity.Parcours;

import java.util.List;

public record ParcoursResponse(
        Long idParcours,
        Long idFormation,
        String intituleFormation,
        String intitule,
        String description,
        Boolean publie,
        List<EnseignementResponse> enseignements
) {
    public static ParcoursResponse fromEntity(Parcours p, List<EnseignementResponse> enseignements) {
        return new ParcoursResponse(
                p.getIdParcours(),
                p.getFormation().getIdFormation(),
                p.getFormation().getIntitule(),
                p.getIntitule(),
                p.getDescription(),
                p.getPublie(),
                enseignements
        );
    }

    public static ParcoursResponse fromEntity(Parcours p) {
        return fromEntity(p, null);
    }
}
