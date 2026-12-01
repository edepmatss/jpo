package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.ReservationCreneau;
import sae.jpo_backend.entity.ReservationCreneauId;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface ReservationCreneauRepository extends JpaRepository<ReservationCreneau, ReservationCreneauId> {
    // Mes réservations (espace participant)
    List<ReservationCreneau> findByUtilisateurIdUtilisateurOrderByCreneauHeureDebutAsc(Long idUtilisateur);

    // Liste des inscrits sur un créneau (admin) + compteur pour vérifier la limite de 10 places
    List<ReservationCreneau> findByCreneauIdCreneauOrderByDateReservationAsc(Long idCreneau);
    long countByCreneauIdCreneau(Long idCreneau);
    boolean existsByUtilisateurIdUtilisateurAndCreneauIdCreneau(Long idUtilisateur, Long idCreneau);

    // Vérifier si le participant a déjà réservé un autre créneau qui chevauche cet horaire
    @Query("""
            SELECT COUNT(r) > 0 FROM ReservationCreneau r
            WHERE r.utilisateur.idUtilisateur = :idUtilisateur
              AND r.creneau.heureDebut < :heureFin
              AND r.creneau.heureFin > :heureDebut
            """)
    boolean hasChevauchementHoraire(
            @Param("idUtilisateur") Long idUtilisateur,
            @Param("heureDebut") LocalTime heureDebut,
            @Param("heureFin") LocalTime heureFin
    );
}
