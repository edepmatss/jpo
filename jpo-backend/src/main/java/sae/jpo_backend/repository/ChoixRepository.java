package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Choix;

import java.util.List;

@Repository
public interface ChoixRepository extends JpaRepository<Choix, Long> {
    List<Choix> findByQuestionIdQuestionOrderByOrdreAsc(Long idQuestion);

    // Trouver tous les choix d'un formulaire
    List<Choix> findByFormulaireIdFormulaire(Long idFormulaire);
}
