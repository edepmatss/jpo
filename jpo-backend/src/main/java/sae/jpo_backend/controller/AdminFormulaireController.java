package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.formulaire.*;
import sae.jpo_backend.service.FormulaireService;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminFormulaireController {

    private final FormulaireService formulaireService;

    public AdminFormulaireController(FormulaireService formulaireService) {
        this.formulaireService = formulaireService;
    }

    // ==================== FORMULAIRES ====================

    @GetMapping("/formulaires")
    public ResponseEntity<List<FormulaireDetailResponse>> listerFormulaires() {
        return ResponseEntity.ok(formulaireService.adminListerFormulaires());
    }

    @GetMapping("/formulaires/{id}")
    public ResponseEntity<FormulaireDetailResponse> detailFormulaire(@PathVariable Long id) {
        return ResponseEntity.ok(formulaireService.adminDetailFormulaire(id));
    }

    @PostMapping("/formulaires")
    public ResponseEntity<FormulaireDetailResponse> creerFormulaire(@Valid @RequestBody FormulaireRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formulaireService.creerFormulaire(req));
    }

    @PutMapping("/formulaires/{id}")
    public ResponseEntity<FormulaireDetailResponse> modifierFormulaire(
            @PathVariable Long id,
            @Valid @RequestBody FormulaireRequest req
    ) {
        return ResponseEntity.ok(formulaireService.modifierFormulaire(id, req));
    }

    @PatchMapping("/formulaires/{id}/actif")
    public ResponseEntity<FormulaireDetailResponse> toggleActif(@PathVariable Long id) {
        return ResponseEntity.ok(formulaireService.toggleActif(id));
    }

    @DeleteMapping("/formulaires/{id}")
    public ResponseEntity<Map<String, String>> supprimerFormulaire(@PathVariable Long id) {
        formulaireService.supprimerFormulaire(id);
        return ResponseEntity.ok(Map.of("message", "Formulaire supprimé avec succès"));
    }

    // ==================== QUESTIONS & CHOIX ====================

    @PostMapping("/formulaires/{idFormulaire}/questions")
    public ResponseEntity<QuestionResponse> ajouterQuestion(
            @PathVariable Long idFormulaire,
            @Valid @RequestBody QuestionRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formulaireService.ajouterQuestion(idFormulaire, req));
    }

    @PutMapping("/questions/{idQuestion}")
    public ResponseEntity<QuestionResponse> modifierQuestion(
            @PathVariable Long idQuestion,
            @Valid @RequestBody QuestionRequest req
    ) {
        return ResponseEntity.ok(formulaireService.modifierQuestion(idQuestion, req));
    }

    @DeleteMapping("/questions/{idQuestion}")
    public ResponseEntity<Map<String, String>> supprimerQuestion(@PathVariable Long idQuestion) {
        formulaireService.supprimerQuestion(idQuestion);
        return ResponseEntity.ok(Map.of("message", "Question supprimée avec succès"));
    }

    @PostMapping("/questions/{idQuestion}/choix")
    public ResponseEntity<ChoixResponse> ajouterChoix(
            @PathVariable Long idQuestion,
            @Valid @RequestBody ChoixRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formulaireService.ajouterChoix(idQuestion, req));
    }

    @PutMapping("/choix/{idChoix}")
    public ResponseEntity<ChoixResponse> modifierChoix(
            @PathVariable Long idChoix,
            @Valid @RequestBody ChoixRequest req
    ) {
        return ResponseEntity.ok(formulaireService.modifierChoix(idChoix, req));
    }

    @DeleteMapping("/choix/{idChoix}")
    public ResponseEntity<Map<String, String>> supprimerChoix(@PathVariable Long idChoix) {
        formulaireService.supprimerChoix(idChoix);
        return ResponseEntity.ok(Map.of("message", "Choix supprimé avec succès"));
    }

    // ==================== RESULTATS & EXPORT CSV ====================

    @GetMapping("/formulaires/{id}/soumissions")
    public ResponseEntity<List<SoumissionResponse>> listerSoumissions(@PathVariable Long id) {
        return ResponseEntity.ok(formulaireService.listerSoumissions(id));
    }

    @GetMapping("/formulaires/{id}/resultats")
    public ResponseEntity<FormulaireResultatsResponse> consulterResultats(@PathVariable Long id) {
        return ResponseEntity.ok(formulaireService.consulterResultats(id));
    }

    @GetMapping("/formulaires/{id}/export-csv")
    public ResponseEntity<byte[]> exporterCsv(@PathVariable Long id) {
        String csv = formulaireService.exporterResultatsCsv(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"resultats-formulaire-" + id + ".csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}