package sae.jpo_backend.dto.programme;

import sae.jpo_backend.entity.Evenement;
import sae.jpo_backend.entity.enums.TypeEvenement;

import java.util.List;

/**
 * Vue enrichie d'un événement (Participant connecté & Admin) avec créneaux détaillés.
 */
public record EvenementDetailResponse(
        Long idEvenement,
        String titre,
        String description,
        TypeEvenement type,
        String intervenant,
        Boolean publie,
        Long idSalle,
        String salleNom,
        String salleEtage,
        Long idJpo,
        List<CreneauDetailResponse> creneaux
) {
    public static EvenementDetailResponse from(Evenement e, List<CreneauDetailResponse> creneaux) {
        Long idSalle = e.getSalle() != null ? e.getSalle().getIdSalle() : null;
        String salleNom = e.getSalle() != null ? e.getSalle().getNom() : null;
        String salleEtage = e.getSalle() != null ? e.getSalle().getEtage() : null;

        return new EvenementDetailResponse(
                e.getIdEvenement(),
                e.getTitre(),
                e.getDescription(),
                e.getType(),
                e.getIntervenant(),
                e.getPublie(),
                idSalle,
                salleNom,
                salleEtage,
                e.getJpo().getIdJpo(),
                creneaux
        );
    }
}
