package sae.jpo_backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.entity.Jpo;
import sae.jpo_backend.repository.JpoRepository;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/jpos")
public class JpoController {

    private final JpoRepository jpoRepository;

    public JpoController(JpoRepository jpoRepository) {
        this.jpoRepository = jpoRepository;
    }

    @GetMapping
    public List<Jpo> getAll() {
        return jpoRepository.findAll();
    }

    @GetMapping("/courante")
    public Jpo getJpoCourante() {
        return jpoRepository.findFirstByDateJpoGreaterThanEqualOrderByDateJpoAsc(LocalDate.now())
                .orElseGet(() -> jpoRepository.findAll().stream()
                        .findFirst()
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune JPO configurée.")));
    }
}
