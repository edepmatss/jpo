package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.avis.CommentaireRequest;
import sae.jpo_backend.dto.avis.CommentaireResponse;
import sae.jpo_backend.dto.avis.EvenementAvisResponse;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.service.CommentaireService;

@RestController
@RequestMapping("/api/commentaires")
public class CommentaireController {

    private final CommentaireService commentaireService;

    public CommentaireController(CommentaireService commentaireService) {
        this.commentaireService = commentaireService;
    }

    @GetMapping("/evenement/{idEvenement}")
    public ResponseEntity<EvenementAvisResponse> listerParEvenement(@PathVariable Long idEvenement) {
        return ResponseEntity.ok(commentaireService.listerAvisEvenement(idEvenement));
    }

    @PostMapping
    public ResponseEntity<CommentaireResponse> ajouterCommentaire(
            @AuthenticationPrincipal Utilisateur participant,
            @Valid @RequestBody CommentaireRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(commentaireService.ajouterCommentaire(participant, req));
    }
}