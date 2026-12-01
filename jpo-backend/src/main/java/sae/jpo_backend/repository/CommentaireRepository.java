package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Commentaire;

import java.util.List;

@Repository
public interface CommentaireRepository extends JpaRepository<Commentaire, Long> {
    // Commentaires d'un événement affichés directement du plus récent au plus ancien
    List<Commentaire> findByEvenementIdEvenementOrderByDateCommentaireDesc(Long idEvenement);
    List<Commentaire> findByUtilisateurIdUtilisateurOrderByDateCommentaireDesc(Long idUtilisateur);

    // Note moyenne d'un événement (stats / affichage)
    @Query("SELECT AVG(c.note) FROM Commentaire c WHERE c.evenement.idEvenement = :idEvenement AND c.note IS NOT NULL")
    Double avgNoteByEvenement(@Param("idEvenement") Long idEvenement);
}
