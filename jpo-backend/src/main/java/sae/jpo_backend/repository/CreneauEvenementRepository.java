package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.CreneauEvenement;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface CreneauEvenementRepository extends JpaRepository<CreneauEvenement, Long> {
    // Créneaux d'un événement triés par horaire
    List<CreneauEvenement> findByEvenementIdEvenementOrderByHeureDebutAsc(Long idEvenement);
    List<CreneauEvenement> findByEvenementIdEvenementAndActifTrueOrderByHeureDebutAsc(Long idEvenement);

    // Créneaux disponibles : capaciteMax NULL (conférences illimitées) OU places restantes > 0 (ateliers/jeux max 10)
    @Query("""
            SELECT c FROM CreneauEvenement c
            WHERE c.evenement.idEvenement = :idEvenement
              AND c.actif = true
              AND (c.capaciteMax IS NULL
                   OR (SELECT COUNT(r) FROM ReservationCreneau r WHERE r.creneau = c) < c.capaciteMax)
            ORDER BY c.heureDebut ASC
            """)
    List<CreneauEvenement> findCreneauxDisponibles(@Param("idEvenement") Long idEvenement);

    // Détection de conflit d'occupation de salle sur une plage horaire (BAC-06)
    @Query("""
            SELECT c FROM CreneauEvenement c
            WHERE c.evenement.salle.idSalle = :idSalle
              AND c.heureDebut < :heureFin
              AND c.heureFin > :heureDebut
              AND (:excludeId IS NULL OR c.idCreneau <> :excludeId)
            """)
    List<CreneauEvenement> findConflitsSalle(
            @Param("idSalle") Long idSalle,
            @Param("heureDebut") LocalTime heureDebut,
            @Param("heureFin") LocalTime heureFin,
            @Param("excludeId") Long excludeId
    );
}
