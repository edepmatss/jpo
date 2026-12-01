package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.auth.UserProfileResponse;
import sae.jpo_backend.dto.participant.ParticipantSpaceResponse;
import sae.jpo_backend.dto.participant.ReservationSummaryResponse;
import sae.jpo_backend.dto.participant.UpdateProfileRequest;
import sae.jpo_backend.entity.CentreInteret;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.repository.CentreInteretRepository;
import sae.jpo_backend.repository.ReservationCreneauRepository;
import sae.jpo_backend.repository.UtilisateurRepository;

import java.util.HashSet;
import java.util.List;

@Service
public class ParticipantService {

    private final UtilisateurRepository utilisateurRepository;
    private final CentreInteretRepository centreInteretRepository;
    private final ReservationCreneauRepository reservationCreneauRepository;

    public ParticipantService(
            UtilisateurRepository utilisateurRepository,
            CentreInteretRepository centreInteretRepository,
            ReservationCreneauRepository reservationCreneauRepository
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.centreInteretRepository = centreInteretRepository;
        this.reservationCreneauRepository = reservationCreneauRepository;
    }

    @Transactional(readOnly = true)
    public ParticipantSpaceResponse getMySpace(Long idUtilisateur) {
        Utilisateur user = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));

        List<ReservationSummaryResponse> reservations = reservationCreneauRepository
                .findByUtilisateurIdUtilisateurOrderByCreneauHeureDebutAsc(idUtilisateur)
                .stream()
                .map(ReservationSummaryResponse::from)
                .toList();

        return new ParticipantSpaceResponse(UserProfileResponse.from(user), reservations);
    }

    @Transactional
    public UserProfileResponse updateProfile(Long idUtilisateur, UpdateProfileRequest request) {
        Utilisateur user = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));

        user.setNom(request.nom().trim());
        user.setPrenom(request.prenom().trim());

        // On fige les centres d'intérêt "Avant JPO" une fois le participant scanné présent le jour J
        if (request.centreInteretIds() != null && !Boolean.TRUE.equals(user.getPresence())) {
            List<CentreInteret> interets = centreInteretRepository.findAllById(request.centreInteretIds());
            user.setCentresInteret(new HashSet<>(interets));
        }

        utilisateurRepository.save(user);
        return UserProfileResponse.from(user);
    }

    @Transactional
    public void deleteMyAccount(Long idUtilisateur) {
        if (!utilisateurRepository.existsById(idUtilisateur)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable.");
        }
        // ON DELETE CASCADE en BDD nettoie automatiquement réservations, centres d'intérêt, commentaires et soumissions
        utilisateurRepository.deleteById(idUtilisateur);
    }
}
