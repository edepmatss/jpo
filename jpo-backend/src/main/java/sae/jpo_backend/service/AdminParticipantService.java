package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.admin.ScanQrResponse;
import sae.jpo_backend.dto.auth.UserProfileResponse;
import sae.jpo_backend.dto.participant.ParticipantSpaceResponse;
import sae.jpo_backend.dto.participant.ReservationSummaryResponse;
import sae.jpo_backend.entity.CentreInteret;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.entity.enums.Role;
import sae.jpo_backend.repository.ReservationCreneauRepository;
import sae.jpo_backend.repository.UtilisateurRepository;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminParticipantService {

    private static final DateTimeFormatter CSV_DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final UtilisateurRepository utilisateurRepository;
    private final ReservationCreneauRepository reservationRepository;

    public AdminParticipantService(
            UtilisateurRepository utilisateurRepository,
            ReservationCreneauRepository reservationRepository
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> listParticipants(String q, Boolean presence) {
        List<Utilisateur> participants = utilisateurRepository.findByRole(Role.PARTICIPANT);

        String search = (q != null && !q.isBlank()) ? q.trim().toLowerCase() : null;

        return participants.stream()
                .filter(u -> presence == null || presence.equals(u.getPresence()))
                .filter(u -> search == null
                        || u.getNom().toLowerCase().contains(search)
                        || u.getPrenom().toLowerCase().contains(search)
                        || u.getEmail().toLowerCase().contains(search))
                .map(UserProfileResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ParticipantSpaceResponse getParticipantDetail(Long idUtilisateur) {
        Utilisateur user = findParticipantOrThrow(idUtilisateur);
        List<ReservationSummaryResponse> reservations = reservationRepository
                .findByUtilisateurIdUtilisateurOrderByCreneauHeureDebutAsc(idUtilisateur)
                .stream()
                .map(ReservationSummaryResponse::from)
                .toList();
        return new ParticipantSpaceResponse(UserProfileResponse.from(user), reservations);
    }

    @Transactional
    public ScanQrResponse scanQrCode(String qrCodeToken) {
        Utilisateur user = utilisateurRepository.findByQrCodeToken(qrCodeToken.trim())
                .filter(u -> u.getRole() == Role.PARTICIPANT)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "QR Code invalide ou inconnu."));

        List<ReservationSummaryResponse> reservations = reservationRepository
                .findByUtilisateurIdUtilisateurOrderByCreneauHeureDebutAsc(user.getIdUtilisateur())
                .stream()
                .map(ReservationSummaryResponse::from)
                .toList();

        if (Boolean.TRUE.equals(user.getPresence())) {
            String msg = "Participant déjà scanné présent"
                    + (user.getDateScanPresence() != null ? " à " + user.getDateScanPresence().format(CSV_DATE_FMT) : "")
                    + ".";
            return new ScanQrResponse(true, msg, UserProfileResponse.from(user), reservations);
        }

        user.setPresence(true);
        user.setDateScanPresence(LocalDateTime.now());
        utilisateurRepository.save(user);

        return new ScanQrResponse(
                false,
                "Présence validée pour " + user.getPrenom() + " " + user.getNom() + " !",
                UserProfileResponse.from(user),
                reservations
        );
    }

    @Transactional
    public UserProfileResponse updatePresence(Long idUtilisateur, boolean presence) {
        Utilisateur user = findParticipantOrThrow(idUtilisateur);
        user.setPresence(presence);
        user.setDateScanPresence(presence ? LocalDateTime.now() : null);
        utilisateurRepository.save(user);
        return UserProfileResponse.from(user);
    }

    @Transactional
    public void deleteParticipant(Long idUtilisateur) {
        Utilisateur user = findParticipantOrThrow(idUtilisateur);
        utilisateurRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public String exportParticipantsCsv() {
        List<Utilisateur> participants = utilisateurRepository.findByRole(Role.PARTICIPANT);

        // BOM UTF-8 (\uFEFF) pour que Microsoft Excel affiche correctement les accents
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("id;nom;prenom;email;email_verifie;presence;date_scan_presence;centres_interet\n");

        for (Utilisateur u : participants) {
            String interets = u.getCentresInteret().stream()
                    .map(CentreInteret::getLibelle)
                    .sorted()
                    .collect(Collectors.joining(" | "));

            sb.append(u.getIdUtilisateur()).append(';')
                    .append(escapeCsv(u.getNom())).append(';')
                    .append(escapeCsv(u.getPrenom())).append(';')
                    .append(escapeCsv(u.getEmail())).append(';')
                    .append(Boolean.TRUE.equals(u.getEmailVerifie()) ? "Oui" : "Non").append(';')
                    .append(Boolean.TRUE.equals(u.getPresence()) ? "Présent" : "Absent").append(';')
                    .append(u.getDateScanPresence() != null ? u.getDateScanPresence().format(CSV_DATE_FMT) : "").append(';')
                    .append(escapeCsv(interets)).append('\n');
        }
        return sb.toString();
    }

    private Utilisateur findParticipantOrThrow(Long idUtilisateur) {
        return utilisateurRepository.findById(idUtilisateur)
                .filter(u -> u.getRole() == Role.PARTICIPANT)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Participant introuvable."));
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(";") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
