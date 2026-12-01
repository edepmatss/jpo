package sae.jpo_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.programme.EvenementDetailResponse;
import sae.jpo_backend.dto.programme.PublicEvenementResponse;
import sae.jpo_backend.entity.Jpo;
import sae.jpo_backend.entity.Salle;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.entity.enums.TypeEvenement;
import sae.jpo_backend.repository.JpoRepository;
import sae.jpo_backend.service.ProgrammeService;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProgrammeController {

    private final ProgrammeService programmeService;
    private final JpoRepository jpoRepository;

    public ProgrammeController(ProgrammeService programmeService, JpoRepository jpoRepository) {
        this.programmeService = programmeService;
        this.jpoRepository = jpoRepository;
    }

    // Vue publique (vitrine) : horaires uniquement, sans capacités ni nombre d'inscrits
    @GetMapping("/evenements")
    public List<PublicEvenementResponse> getPublicEvenements(
            @RequestParam(required = false) Long idJpo,
            @RequestParam(required = false) TypeEvenement type
    ) {
        Long resolvedJpoId = resolveJpoId(idJpo);
        return programmeService.getPublicEvenements(resolvedJpoId, type);
    }

    @GetMapping("/evenements/{id}")
    public PublicEvenementResponse getPublicEvenementById(@PathVariable Long id) {
        return programmeService.getPublicEvenementById(id);
    }

    @GetMapping("/salles")
    public List<Salle> getPublicSalles() {
        return programmeService.getPublicSalles();
    }

    // Vue Participant connecté (JWT requis) : programme enrichi avec places restantes & dejaReserveParMoi
    @GetMapping("/participant/programme")
    public List<EvenementDetailResponse> getParticipantProgramme(
            @AuthenticationPrincipal Utilisateur currentUser,
            @RequestParam(required = false) Long idJpo,
            @RequestParam(required = false) TypeEvenement type
    ) {
        Long resolvedJpoId = resolveJpoId(idJpo);
        return programmeService.getParticipantProgramme(resolvedJpoId, type, currentUser.getIdUtilisateur());
    }

    private Long resolveJpoId(Long idJpo) {
        if (idJpo != null) {
            return idJpo;
        }
        return jpoRepository.findFirstByDateJpoGreaterThanEqualOrderByDateJpoAsc(LocalDate.now())
                .or(() -> jpoRepository.findAll().stream().findFirst())
                .map(Jpo::getIdJpo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune JPO configurée."));
    }
}
