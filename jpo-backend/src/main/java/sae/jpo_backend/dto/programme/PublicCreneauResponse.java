package sae.jpo_backend.dto.programme;

import sae.jpo_backend.entity.CreneauEvenement;

import java.time.LocalTime;

/**
 * Vue publique d'un créneau : uniquement les horaires, sans capacités ni nombre d'inscrits.
 */
public record PublicCreneauResponse(
        Long idCreneau,
        String libelle,
        LocalTime heureDebut,
        LocalTime heureFin
) {
    public static PublicCreneauResponse from(CreneauEvenement c) {
        return new PublicCreneauResponse(
                c.getIdCreneau(),
                c.getLibelle(),
                c.getHeureDebut(),
                c.getHeureFin()
        );
    }
}
