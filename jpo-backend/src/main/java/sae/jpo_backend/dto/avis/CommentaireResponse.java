package sae.jpo_backend.dto.avis;

import sae.jpo_backend.entity.Commentaire;

import java.time.LocalDateTime;

public record CommentaireResponse(
        Long idCommentaire,
        Long idEvenement,
        String titreEvenement,
        String auteurPrenom,
        String auteurInitialeNom,
        String contenu,
        Short note,
        LocalDateTime dateCommentaire
) {
    public static CommentaireResponse fromEntity(Commentaire c) {
        String nom = c.getUtilisateur().getNom();
        String initiale = (nom != null && !nom.isBlank()) ? nom.substring(0, 1).toUpperCase() + "." : "";
        return new CommentaireResponse(
                c.getIdCommentaire(),
                c.getEvenement().getIdEvenement(),
                c.getEvenement().getTitre(),
                c.getUtilisateur().getPrenom(),
                initiale,
                c.getContenu(),
                c.getNote(),
                c.getDateCommentaire()
        );
    }
}