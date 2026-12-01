package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Formulaire;

import java.util.List;
import java.util.Optional;

@Repository
public interface FormulaireRepository extends JpaRepository<Formulaire, Long> {
    List<Formulaire> findByJpoIdJpo(Long idJpo);
    Optional<Formulaire> findFirstByJpoIdJpoAndActifTrue(Long idJpo);
}
