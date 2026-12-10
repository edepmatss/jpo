package sae.jpo_backend.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import sae.jpo_backend.dto.stats.VisiteRequest;
import sae.jpo_backend.service.StatsService;

import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @PostMapping("/visite")
    public ResponseEntity<Map<String, Object>> enregistrerVisite(@Valid @RequestBody VisiteRequest req) {
        return ResponseEntity.ok(statsService.enregistrerVisite(req));
    }
}