package sae.jpo_backend.dto.auth;

import sae.jpo_backend.entity.CentreInteret;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.entity.enums.Role;
import sae.jpo_backend.entity.enums.StatutInscription;

import java.time.LocalDateTime;
import java.util.List;

public record UserProfileResponse(
        Long idUtilisateur,
        String identifiant,
        String nom,
        String prenom,
        String email,
        Role role,
        Boolean emailVerifie,
        StatutInscription statutInscription,
        String qrCodeToken,
        Boolean presence,
        LocalDateTime dateScanPresence,
        List<String> centresInteret
) {
    public static UserProfileResponse from(Utilisateur u) {
        List<String> interets = u.getCentresInteret().stream()
                .map(CentreInteret::getLibelle)
                .sorted()
                .toList();

        return new UserProfileResponse(
                u.getIdUtilisateur(),
                u.getIdentifiant(),
                u.getNom(),
                u.getPrenom(),
                u.getEmail(),
                u.getRole(),
                u.getEmailVerifie(),
                u.getStatutInscription(),
                u.getQrCodeToken(),
                u.getPresence(),
                u.getDateScanPresence(),
                interets
        );
    }
}
