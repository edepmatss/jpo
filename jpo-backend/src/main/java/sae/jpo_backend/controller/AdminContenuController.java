package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.contenu.*;
import sae.jpo_backend.service.ContenuService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminContenuController {

    private final ContenuService contenuService;

    public AdminContenuController(ContenuService contenuService) {
        this.contenuService = contenuService;
    }

    // ==================== FORMATIONS ====================

    @GetMapping("/formations")
    public ResponseEntity<List<FormationResponse>> listerFormations() {
        return ResponseEntity.ok(contenuService.adminListerFormations());
    }

    @PostMapping("/formations")
    public ResponseEntity<FormationResponse> creerFormation(@Valid @RequestBody FormationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contenuService.creerFormation(req));
    }

    @PutMapping("/formations/{id}")
    public ResponseEntity<FormationResponse> modifierFormation(
            @PathVariable Long id,
            @Valid @RequestBody FormationRequest req
    ) {
        return ResponseEntity.ok(contenuService.modifierFormation(id, req));
    }

    @PatchMapping("/formations/{id}/publication")
    public ResponseEntity<FormationResponse> togglePublicationFormation(@PathVariable Long id) {
        return ResponseEntity.ok(contenuService.togglePublicationFormation(id));
    }

    @DeleteMapping("/formations/{id}")
    public ResponseEntity<Map<String, String>> supprimerFormation(@PathVariable Long id) {
        contenuService.supprimerFormation(id);
        return ResponseEntity.ok(Map.of("message", "Formation supprimée avec succès"));
    }

    // ==================== PARCOURS ====================

    @GetMapping("/parcours")
    public ResponseEntity<List<ParcoursResponse>> listerParcours() {
        return ResponseEntity.ok(contenuService.adminListerParcours());
    }

    @PostMapping("/parcours")
    public ResponseEntity<ParcoursResponse> creerParcours(@Valid @RequestBody ParcoursRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contenuService.creerParcours(req));
    }

    @PutMapping("/parcours/{id}")
    public ResponseEntity<ParcoursResponse> modifierParcours(
            @PathVariable Long id,
            @Valid @RequestBody ParcoursRequest req
    ) {
        return ResponseEntity.ok(contenuService.modifierParcours(id, req));
    }

    @PatchMapping("/parcours/{id}/publication")
    public ResponseEntity<ParcoursResponse> togglePublicationParcours(@PathVariable Long id) {
        return ResponseEntity.ok(contenuService.togglePublicationParcours(id));
    }

    @DeleteMapping("/parcours/{id}")
    public ResponseEntity<Map<String, String>> supprimerParcours(@PathVariable Long id) {
        contenuService.supprimerParcours(id);
        return ResponseEntity.ok(Map.of("message", "Parcours supprimé avec succès"));
    }

    // ==================== ENSEIGNEMENTS ====================

    @GetMapping("/enseignements")
    public ResponseEntity<List<EnseignementResponse>> listerEnseignements() {
        return ResponseEntity.ok(contenuService.adminListerEnseignements());
    }

    @PostMapping("/enseignements")
    public ResponseEntity<EnseignementResponse> creerEnseignement(@Valid @RequestBody EnseignementRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contenuService.creerEnseignement(req));
    }

    @PutMapping("/enseignements/{id}")
    public ResponseEntity<EnseignementResponse> modifierEnseignement(
            @PathVariable Long id,
            @Valid @RequestBody EnseignementRequest req
    ) {
        return ResponseEntity.ok(contenuService.modifierEnseignement(id, req));
    }

    @PatchMapping("/enseignements/{id}/publication")
    public ResponseEntity<EnseignementResponse> togglePublicationEnseignement(@PathVariable Long id) {
        return ResponseEntity.ok(contenuService.togglePublicationEnseignement(id));
    }

    @DeleteMapping("/enseignements/{id}")
    public ResponseEntity<Map<String, String>> supprimerEnseignement(@PathVariable Long id) {
        contenuService.supprimerEnseignement(id);
        return ResponseEntity.ok(Map.of("message", "Enseignement supprimé avec succès"));
    }

    // ==================== RESSOURCES ====================

    @GetMapping("/ressources")
    public ResponseEntity<List<RessourceResponse>> listerRessources() {
        return ResponseEntity.ok(contenuService.adminListerRessources());
    }

    @PostMapping("/ressources")
    public ResponseEntity<RessourceResponse> creerRessource(@Valid @RequestBody RessourceRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contenuService.creerRessource(req));
    }

    @PutMapping("/ressources/{id}")
    public ResponseEntity<RessourceResponse> modifierRessource(
            @PathVariable Long id,
            @Valid @RequestBody RessourceRequest req
    ) {
        return ResponseEntity.ok(contenuService.modifierRessource(id, req));
    }

    @PatchMapping("/ressources/{id}/publication")
    public ResponseEntity<RessourceResponse> togglePublicationRessource(@PathVariable Long id) {
        return ResponseEntity.ok(contenuService.togglePublicationRessource(id));
    }

    @DeleteMapping("/ressources/{id}")
    public ResponseEntity<Map<String, String>> supprimerRessource(@PathVariable Long id) {
        contenuService.supprimerRessource(id);
        return ResponseEntity.ok(Map.of("message", "Ressource supprimée avec succès"));
    }
}
