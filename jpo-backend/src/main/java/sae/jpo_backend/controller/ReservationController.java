package sae.jpo_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.participant.ReservationSummaryResponse;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.service.ReservationService;

import java.util.Map;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping("/{idCreneau}")
    public ResponseEntity<ReservationSummaryResponse> reserver(
            @AuthenticationPrincipal Utilisateur currentUser,
            @PathVariable Long idCreneau
    ) {
        ReservationSummaryResponse created = reservationService.reserverCreneau(currentUser.getIdUtilisateur(), idCreneau);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{idCreneau}")
    public ResponseEntity<Map<String, String>> annuler(
            @AuthenticationPrincipal Utilisateur currentUser,
            @PathVariable Long idCreneau
    ) {
        reservationService.annulerReservation(currentUser.getIdUtilisateur(), idCreneau);
        return ResponseEntity.ok(Map.of("message", "Réservation annulée et place libérée."));
    }
}
