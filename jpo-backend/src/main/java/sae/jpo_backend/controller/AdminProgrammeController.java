package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.programme.*;
import sae.jpo_backend.entity.Jpo;
import sae.jpo_backend.entity.Salle;
import sae.jpo_backend.service.ProgrammeService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminProgrammeController {

    private final ProgrammeService programmeService;

    public AdminProgrammeController(ProgrammeService programmeService) {
        this.programmeService = programmeService;
    }

    // ==================== JPO ====================

    @PostMapping("/jpos")
    public ResponseEntity<Jpo> createJpo(@Valid @RequestBody JpoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(programmeService.createJpo(request));
    }

    @PutMapping("/jpos/{id}")
    public ResponseEntity<Jpo> updateJpo(@PathVariable Long id, @Valid @RequestBody JpoRequest request) {
        return ResponseEntity.ok(programmeService.updateJpo(id, request));
    }

    // ==================== SALLES ====================

    @GetMapping("/salles")
    public List<Salle> getAllSalles() {
        return programmeService.getAllSalles();
    }

    @PostMapping("/salles")
    public ResponseEntity<Salle> createSalle(@Valid @RequestBody SalleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(programmeService.createSalle(request));
    }

    @PutMapping("/salles/{id}")
    public ResponseEntity<Salle> updateSalle(@PathVariable Long id, @Valid @RequestBody SalleRequest request) {
        return ResponseEntity.ok(programmeService.updateSalle(id, request));
    }

    @DeleteMapping("/salles/{id}")
    public ResponseEntity<Void> deleteSalle(@PathVariable Long id) {
        programmeService.deleteSalle(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== ÉVÉNEMENTS ====================

    @GetMapping("/evenements")
    public List<EvenementDetailResponse> getAdminEvenements(@RequestParam(required = false) Long idJpo) {
        return programmeService.getAdminEvenements(idJpo);
    }

    @PostMapping("/evenements")
    public ResponseEntity<EvenementDetailResponse> createEvenement(@Valid @RequestBody EvenementRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(programmeService.createEvenement(request));
    }

    @PutMapping("/evenements/{id}")
    public ResponseEntity<EvenementDetailResponse> updateEvenement(
            @PathVariable Long id,
            @Valid @RequestBody EvenementRequest request
    ) {
        return ResponseEntity.ok(programmeService.updateEvenement(id, request));
    }

    @PatchMapping("/evenements/{id}/publier")
    public ResponseEntity<EvenementDetailResponse> togglePublie(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        boolean publie = Boolean.TRUE.equals(body.get("publie"));
        return ResponseEntity.ok(programmeService.togglePublie(id, publie));
    }

    @DeleteMapping("/evenements/{id}")
    public ResponseEntity<Void> deleteEvenement(@PathVariable Long id) {
        programmeService.deleteEvenement(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== CRÉNEAUX ====================

    @PostMapping("/evenements/{idEvenement}/creneaux")
    public ResponseEntity<CreneauDetailResponse> createCreneau(
            @PathVariable Long idEvenement,
            @Valid @RequestBody CreneauRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(programmeService.createCreneau(idEvenement, request));
    }

    @PutMapping("/creneaux/{id}")
    public ResponseEntity<CreneauDetailResponse> updateCreneau(
            @PathVariable Long id,
            @Valid @RequestBody CreneauRequest request
    ) {
        return ResponseEntity.ok(programmeService.updateCreneau(id, request));
    }

    @DeleteMapping("/creneaux/{id}")
    public ResponseEntity<Void> deleteCreneau(@PathVariable Long id) {
        programmeService.deleteCreneau(id);
        return ResponseEntity.noContent().build();
    }
}
