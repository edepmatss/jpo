package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Soumission;

import java.util.List;
import java.util.Optional;

@Repository
public interface SoumissionRepository extends JpaRepository<Soumission, Long> {
    // Vérifier si le participant a déjà répondu au formulaire de satisfaction
    boolean existsByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(Long idFormulaire, Long idUtilisateur);
    Optional<Soumission> findByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(Long idFormulaire, Long idUtilisateur);

    // Administration & stats (BAC-09 / BAC-10)
    List<Soumission> findByFormulaireIdFormulaireOrderByDateSoumissionDesc(Long idFormulaire);
    long countByFormulaireIdFormulaire(Long idFormulaire);
}
