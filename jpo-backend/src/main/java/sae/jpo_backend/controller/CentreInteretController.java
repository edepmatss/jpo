package sae.jpo_backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import sae.jpo_backend.entity.CentreInteret;
import sae.jpo_backend.repository.CentreInteretRepository;

import java.util.List;

@RestController
@RequestMapping("/api/centres-interet")
public class CentreInteretController {

    private final CentreInteretRepository centreInteretRepository;

    public CentreInteretController(CentreInteretRepository centreInteretRepository) {
        this.centreInteretRepository = centreInteretRepository;
    }

    @GetMapping
    public List<CentreInteret> getAll() {
        return centreInteretRepository.findAll();
    }
}
