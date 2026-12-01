package sae.jpo_backend.dto.programme;

import sae.jpo_backend.entity.CreneauEvenement;

import java.time.LocalTime;

/**
 * Vue enrichie d'un créneau (Participant connecté & Admin) avec places restantes et état de réservation.
 */
public record CreneauDetailResponse(
        Long idCreneau,
        String libelle,
        LocalTime heureDebut,
        LocalTime heureFin,
        Integer capaciteMax,
        long placesPrises,
        Integer placesRestantes,
        boolean complet,
        boolean dejaReserveParMoi,
        Boolean actif
) {
    public static CreneauDetailResponse from(CreneauEvenement c, long placesPrises, boolean dejaReserveParMoi) {
        Integer cap = c.getCapaciteMax();
        Integer restantes = cap != null ? Math.max(0, cap - (int) placesPrises) : null;
        boolean complet = cap != null && placesPrises >= cap;

        return new CreneauDetailResponse(
                c.getIdCreneau(),
                c.getLibelle(),
                c.getHeureDebut(),
                c.getHeureFin(),
                cap,
                placesPrises,
                restantes,
                complet,
                dejaReserveParMoi,
                c.getActif()
        );
    }
}
