package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.auth.UserProfileResponse;
import sae.jpo_backend.dto.formulaire.FormulaireRequest;
import sae.jpo_backend.dto.formulaire.FormulaireResponse;
import sae.jpo_backend.entity.Reponse;
import sae.jpo_backend.entity.Soumission;
import sae.jpo_backend.service.FormulaireService;

import java.util.Map;

@RestController
@RequestMapping("/api/formulaire")
public class FormulaireController {

    private final FormulaireService formulaireService;

    public FormulaireController(FormulaireService formulaireService) {
        this.formulaireService = formulaireService;
    }

    @PostMapping("/soumission")
    public ResponseEntity<Soumission> submitFormulaire(@RequestBody FormulaireRequest formulaireRequest, @AuthenticationPrincipal UserProfileResponse userProfile) {
        Long formulaireId = formulaireRequest.getFormulaireId();
        Long utilisateurId = userProfile.getIdUtilisateur();
        Soumission soumission = formulaireService.saveSoumission(formulaireId, utilisateurId);

        // Parcourir les réponses et les enregistrer
        for (Map.Entry<String, Object> entry : formulaireRequest.getReponses().entrySet()) {
            if (!entry.getKey().equals("formulaireId")) {
                Long questionId = Long.valueOf(entry.getKey());
                String reponseValue = entry.getValue().toString();
                formulaireService.saveReponse(reponseValue, questionId, soumission.getIdSoumission());
            }
        }

        return ResponseEntity.ok(soumission);
    }

    @GetMapping("/reponses/{questionId}")
    public ResponseEntity<?> getReponsesByQuestionId(@PathVariable Long questionId) {
        return ResponseEntity.ok(formulaireService.getReponsesByQuestionId(questionId));
    }

    @DeleteMapping("/reponse/{idReponse}")
    public ResponseEntity<?> deleteReponse(@PathVariable Long idReponse) {
        formulaireService.deleteReponse(idReponse);
        return ResponseEntity.ok().build();
    }
}
