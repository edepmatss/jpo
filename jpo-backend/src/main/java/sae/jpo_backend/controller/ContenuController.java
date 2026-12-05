package sae.jpo_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.contenu.*;
import sae.jpo_backend.entity.enums.TypeEnseignement;
import sae.jpo_backend.entity.enums.TypeRessource;
import sae.jpo_backend.service.ContenuService;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ContenuController {

    private final ContenuService contenuService;

    public ContenuController(ContenuService contenuService) {
        this.contenuService = contenuService;
    }

    @GetMapping("/formations")
    public ResponseEntity<List<FormationResponse>> listerFormations() {
        return ResponseEntity.ok(contenuService.listerFormationsPubliees());
    }

    @GetMapping("/formations/{id}")
    public ResponseEntity<FormationDetailResponse> detailFormation(@PathVariable Long id) {
        return ResponseEntity.ok(contenuService.detailFormationPubliee(id));
    }

    @GetMapping("/parcours")
    public ResponseEntity<List<ParcoursResponse>> listerParcours(
            @RequestParam(required = false) Long idFormation
    ) {
        return ResponseEntity.ok(contenuService.listerParcoursPublies(idFormation));
    }

    @GetMapping("/enseignements")
    public ResponseEntity<List<EnseignementResponse>> listerEnseignements(
            @RequestParam(required = false) Long idParcours,
            @RequestParam(required = false) TypeEnseignement type
    ) {
        return ResponseEntity.ok(contenuService.listerEnseignementsPublies(idParcours, type));
    }

    @GetMapping("/ressources")
    public ResponseEntity<List<RessourceResponse>> listerRessources(
            @RequestParam(required = false) Long idFormation,
            @RequestParam(required = false) TypeRessource type
    ) {
        return ResponseEntity.ok(contenuService.listerRessourcesPubliees(idFormation, type));
    }
}
