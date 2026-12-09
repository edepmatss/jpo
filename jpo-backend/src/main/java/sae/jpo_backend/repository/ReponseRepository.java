package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Reponse;

import java.util.List;

@Repository
public interface ReponseRepository extends JpaRepository<Reponse, Long> {
    List<Reponse> findBySoumissionIdSoumission(Long idSoumission);
    List<Reponse> findByQuestionIdQuestion(Long idQuestion);

    List<Reponse> findByFormulaireIdFormulaire(Long idFormulaire);

    // Stats formulaire : moyenne des notes + répartition par choix
    @Query("SELECT AVG(r.valeurNumerique) FROM Reponse r WHERE r.question.idQuestion = :idQuestion AND r.valeurNumerique IS NOT NULL")
    Double avgNoteByQuestion(@Param("idQuestion") Long idQuestion);

    @Query("""
            SELECT r.choix.libelle, COUNT(r)
            FROM Reponse r
            WHERE r.question.idQuestion = :idQuestion AND r.choix IS NOT NULL
            GROUP BY r.choix.libelle
            ORDER BY COUNT(r) DESC
            """)
    List<Object[]> countRepartitionChoixByQuestion(@Param("idQuestion") Long idQuestion);
}
