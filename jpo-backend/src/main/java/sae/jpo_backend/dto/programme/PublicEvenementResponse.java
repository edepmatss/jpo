package sae.jpo_backend.dto.programme;

import sae.jpo_backend.entity.Evenement;
import sae.jpo_backend.entity.enums.TypeEvenement;

import java.util.List;

/**
 * Vue publique d'un événement (vitrine visiteur anonyme).
 */
public record PublicEvenementResponse(
        Long idEvenement,
        String titre,
        String description,
        TypeEvenement type,
        String intervenant,
        String salleNom,
        String salleEtage,
        List<PublicCreneauResponse> creneaux
) {
    public static PublicEvenementResponse from(Evenement e, List<PublicCreneauResponse> creneaux) {
        String salleNom = e.getSalle() != null ? e.getSalle().getNom() : null;
        String salleEtage = e.getSalle() != null ? e.getSalle().getEtage() : null;
        return new PublicEvenementResponse(
                e.getIdEvenement(),
                e.getTitre(),
                e.getDescription(),
                e.getType(),
                e.getIntervenant(),
                salleNom,
                salleEtage,
                creneaux
        );
    }
}
