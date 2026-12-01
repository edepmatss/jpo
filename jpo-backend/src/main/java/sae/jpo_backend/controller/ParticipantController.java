package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.auth.UserProfileResponse;
import sae.jpo_backend.dto.participant.ParticipantSpaceResponse;
import sae.jpo_backend.dto.participant.UpdateProfileRequest;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.service.ParticipantService;

import java.util.Map;

@RestController
@RequestMapping("/api/participant")
public class ParticipantController {

    private final ParticipantService participantService;

    public ParticipantController(ParticipantService participantService) {
        this.participantService = participantService;
    }

    @GetMapping("/me")
    public ResponseEntity<ParticipantSpaceResponse> getMySpace(@AuthenticationPrincipal Utilisateur currentUser) {
        return ResponseEntity.ok(participantService.getMySpace(currentUser.getIdUtilisateur()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @AuthenticationPrincipal Utilisateur currentUser,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(participantService.updateProfile(currentUser.getIdUtilisateur(), request));
    }

    @DeleteMapping("/me")
    public ResponseEntity<Map<String, String>> deleteMyAccount(@AuthenticationPrincipal Utilisateur currentUser) {
        participantService.deleteMyAccount(currentUser.getIdUtilisateur());
        return ResponseEntity.ok(Map.of("message", "Votre compte et vos données ont bien été supprimés."));
    }
}
