package sae.jpo_backend.dto.participant;

import sae.jpo_backend.entity.ReservationCreneau;
import sae.jpo_backend.entity.enums.TypeEvenement;

import java.time.LocalDateTime;
import java.time.LocalTime;

public record ReservationSummaryResponse(
        Long idCreneau,
        Long idEvenement,
        String evenementTitre,
        TypeEvenement typeEvenement,
        String salleNom,
        String libelleCreneau,
        LocalTime heureDebut,
        LocalTime heureFin,
        LocalDateTime dateReservation
) {
    public static ReservationSummaryResponse from(ReservationCreneau reservation) {
        var creneau = reservation.getCreneau();
        var evenement = creneau.getEvenement();
        String salleNom = evenement.getSalle() != null ? evenement.getSalle().getNom() : null;

        return new ReservationSummaryResponse(
                creneau.getIdCreneau(),
                evenement.getIdEvenement(),
                evenement.getTitre(),
                evenement.getType(),
                salleNom,
                creneau.getLibelle(),
                creneau.getHeureDebut(),
                creneau.getHeureFin(),
                reservation.getDateReservation()
        );
    }
}
