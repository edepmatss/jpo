package sae.jpo_backend.dto.contenu;

import sae.jpo_backend.entity.Ressource;
import sae.jpo_backend.entity.enums.TypeRessource;

import java.time.LocalDateTime;

public record RessourceResponse(
        Long idRessource,
        Long idFormation,
        String intituleFormation,
        String titre,
        TypeRessource type,
        String url,
        LocalDateTime dateAjout,
        Boolean publie
) {
    public static RessourceResponse fromEntity(Ressource r) {
        return new RessourceResponse(
                r.getIdRessource(),
                r.getFormation() != null ? r.getFormation().getIdFormation() : null,
                r.getFormation() != null ? r.getFormation().getIntitule() : null,
                r.getTitre(),
                r.getType(),
                r.getUrl(),
                r.getDateAjout(),
                r.getPublie()
        );
    }
}
