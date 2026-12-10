package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.formulaire.FormulaireParticipantResponse;
import sae.jpo_backend.dto.formulaire.SoumissionRequest;
import sae.jpo_backend.dto.formulaire.SoumissionResponse;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.service.FormulaireService;

@RestController
@RequestMapping("/api/formulaires")
public class FormulaireController {

    private final FormulaireService formulaireService;

    public FormulaireController(FormulaireService formulaireService) {
        this.formulaireService = formulaireService;
    }

    @GetMapping("/courant")
    public ResponseEntity<FormulaireParticipantResponse> getFormulaireCourant(
            @AuthenticationPrincipal Utilisateur utilisateur
    ) {
        return ResponseEntity.ok(formulaireService.getFormulaireCourantPourParticipant(utilisateur));
    }

    @PostMapping("/{id}/soumissions")
    public ResponseEntity<SoumissionResponse> soumettre(
            @PathVariable Long id,
            @AuthenticationPrincipal Utilisateur participant,
            @Valid @RequestBody SoumissionRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(formulaireService.soumettreReponses(id, participant, req));
    }
}