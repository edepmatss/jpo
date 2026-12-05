package sae.jpo_backend.dto.contenu;

import sae.jpo_backend.entity.Enseignement;
import sae.jpo_backend.entity.enums.TypeEnseignement;

public record EnseignementResponse(
        Long idEnseignement,
        Long idParcours,
        String intituleParcours,
        String intitule,
        String description,
        TypeEnseignement type,
        Integer ordre,
        Boolean publie
) {
    public static EnseignementResponse fromEntity(Enseignement e) {
        return new EnseignementResponse(
                e.getIdEnseignement(),
                e.getParcours().getIdParcours(),
                e.getParcours().getIntitule(),
                e.getIntitule(),
                e.getDescription(),
                e.getType(),
                e.getOrdre(),
                e.getPublie()
        );
    }
}
