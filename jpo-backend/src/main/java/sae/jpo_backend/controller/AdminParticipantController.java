package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.admin.ScanQrRequest;
import sae.jpo_backend.dto.admin.ScanQrResponse;
import sae.jpo_backend.dto.auth.UserProfileResponse;
import sae.jpo_backend.dto.participant.ParticipantSpaceResponse;
import sae.jpo_backend.service.AdminParticipantService;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/participants")
public class AdminParticipantController {

    private final AdminParticipantService adminParticipantService;

    public AdminParticipantController(AdminParticipantService adminParticipantService) {
        this.adminParticipantService = adminParticipantService;
    }

    @GetMapping
    public List<UserProfileResponse> listParticipants(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean presence
    ) {
        return adminParticipantService.listParticipants(q, presence);
    }

    @GetMapping("/{id}")
    public ParticipantSpaceResponse getParticipantDetail(@PathVariable Long id) {
        return adminParticipantService.getParticipantDetail(id);
    }

    @PostMapping("/scan-qr")
    public ResponseEntity<ScanQrResponse> scanQrCode(@Valid @RequestBody ScanQrRequest request) {
        return ResponseEntity.ok(adminParticipantService.scanQrCode(request.qrCodeToken()));
    }

    @PatchMapping("/{id}/presence")
    public ResponseEntity<UserProfileResponse> updatePresence(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        boolean presence = Boolean.TRUE.equals(body.get("presence"));
        return ResponseEntity.ok(adminParticipantService.updatePresence(id, presence));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteParticipant(@PathVariable Long id) {
        adminParticipantService.deleteParticipant(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/export-csv")
    public ResponseEntity<byte[]> exportCsv() {
        String csv = adminParticipantService.exportParticipantsCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"participants-jpo.csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}
