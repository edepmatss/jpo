package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.participant.ReservationSummaryResponse;
import sae.jpo_backend.entity.CreneauEvenement;
import sae.jpo_backend.entity.ReservationCreneau;
import sae.jpo_backend.entity.ReservationCreneauId;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.repository.CreneauEvenementRepository;
import sae.jpo_backend.repository.ReservationCreneauRepository;
import sae.jpo_backend.repository.UtilisateurRepository;

import java.time.LocalDateTime;

@Service
public class ReservationService {

    private final ReservationCreneauRepository reservationRepository;
    private final CreneauEvenementRepository creneauRepository;
    private final UtilisateurRepository utilisateurRepository;

    public ReservationService(
            ReservationCreneauRepository reservationRepository,
            CreneauEvenementRepository creneauRepository,
            UtilisateurRepository utilisateurRepository
    ) {
        this.reservationRepository = reservationRepository;
        this.creneauRepository = creneauRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Transactional
    public ReservationSummaryResponse reserverCreneau(Long idUtilisateur, Long idCreneau) {
        Utilisateur utilisateur = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));

        CreneauEvenement creneau = creneauRepository.findById(idCreneau)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable."));

        if (!Boolean.TRUE.equals(creneau.getActif()) || !Boolean.TRUE.equals(creneau.getEvenement().getPublie())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce créneau n'est pas ouvert à la réservation.");
        }

        if (reservationRepository.existsByUtilisateurIdUtilisateurAndCreneauIdCreneau(idUtilisateur, idCreneau)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous avez déjà réservé ce créneau.");
        }

        if (reservationRepository.hasChevauchementHoraire(idUtilisateur, creneau.getHeureDebut(), creneau.getHeureFin())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous avez déjà une réservation sur ce créneau horaire.");
        }

        // Vérification capacité (10 max pour ateliers/jeux ; null = illimité pour conférences)
        if (creneau.getCapaciteMax() != null) {
            long placesPrises = reservationRepository.countByCreneauIdCreneau(idCreneau);
            if (placesPrises >= creneau.getCapaciteMax()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau est complet (capacité maximale atteinte).");
            }
        }

        ReservationCreneau reservation = new ReservationCreneau();
        reservation.setId(new ReservationCreneauId(idUtilisateur, idCreneau));
        reservation.setUtilisateur(utilisateur);
        reservation.setCreneau(creneau);
        reservation.setDateReservation(LocalDateTime.now());

        ReservationCreneau saved = reservationRepository.save(reservation);
        return ReservationSummaryResponse.from(saved);
    }

    @Transactional
    public void annulerReservation(Long idUtilisateur, Long idCreneau) {
        ReservationCreneauId id = new ReservationCreneauId(idUtilisateur, idCreneau);
        if (!reservationRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable.");
        }
        reservationRepository.deleteById(id);
    }
}
