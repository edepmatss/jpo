package sae.jpo_backend.dto.avis;

import java.util.List;

public record EvenementAvisResponse(
        Long idEvenement,
        String titreEvenement,
        Double noteMoyenne,
        int nombreCommentaires,
        List<CommentaireResponse> commentaires
) {
}