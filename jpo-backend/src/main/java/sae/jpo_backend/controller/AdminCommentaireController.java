AdminCommentaireController.java (nouveau)
package sae.jpo_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.avis.CommentaireResponse;
import sae.jpo_backend.service.CommentaireService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/commentaires")
public class AdminCommentaireController {

    private final CommentaireService commentaireService;

    public AdminCommentaireController(CommentaireService commentaireService) {
        this.commentaireService = commentaireService;
    }

    @GetMapping
    public ResponseEntity<List<CommentaireResponse>> listerTous() {
        return ResponseEntity.ok(commentaireService.adminListerTous());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> supprimer(@PathVariable Long id) {
        commentaireService.supprimerCommentaire(id);
        return ResponseEntity.ok(Map.of("message", "Commentaire supprimé avec succès"));
    }
}