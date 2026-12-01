package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.CentreInteret;

import java.util.List;
import java.util.Optional;

@Repository
public interface CentreInteretRepository extends JpaRepository<CentreInteret, Long> {
    Optional<CentreInteret> findByLibelleIgnoreCase(String libelle);
    boolean existsByLibelleIgnoreCase(String libelle);

    // Stats admin : nombre de participants intéressés par chaque domaine MMI
    @Query("""
            SELECT ci.libelle, COUNT(u)
            FROM Utilisateur u JOIN u.centresInteret ci
            WHERE u.role = 'PARTICIPANT'
            GROUP BY ci.libelle
            ORDER BY COUNT(u) DESC
            """)
    List<Object[]> countParticipantsByCentreInteret();
}
