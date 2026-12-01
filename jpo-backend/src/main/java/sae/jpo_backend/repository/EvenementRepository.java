package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Evenement;
import sae.jpo_backend.entity.enums.TypeEvenement;

import java.util.List;

@Repository
public interface EvenementRepository extends JpaRepository<Evenement, Long> {
    // Programme public (événements publiés uniquement)
    List<Evenement> findByJpoIdJpoAndPublieTrue(Long idJpo);
    List<Evenement> findByJpoIdJpoAndTypeAndPublieTrue(Long idJpo, TypeEvenement type);

    // Administration (tous les événements)
    List<Evenement> findByJpoIdJpo(Long idJpo);
    List<Evenement> findBySalleIdSalle(Long idSalle);
}
