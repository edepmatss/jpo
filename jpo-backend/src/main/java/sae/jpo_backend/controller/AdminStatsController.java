package sae.jpo_backend.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.stats.DashboardStatsResponse;
import sae.jpo_backend.service.StatsService;

import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/admin/stats")
public class AdminStatsController {

    private final StatsService statsService;

    public AdminStatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboard(
            @RequestParam(required = false) Long idJpo
    ) {
        return ResponseEntity.ok(statsService.getDashboardStats(idJpo));
    }

    @GetMapping("/export-csv")
    public ResponseEntity<byte[]> exporterStatsCsv(
            @RequestParam(required = false) Long idJpo
    ) {
        String csv = statsService.exporterStatsCsv(idJpo);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"statistiques-jpo.csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}