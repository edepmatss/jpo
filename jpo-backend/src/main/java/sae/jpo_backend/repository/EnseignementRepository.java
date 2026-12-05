package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Enseignement;
import sae.jpo_backend.entity.enums.TypeEnseignement;

import java.util.List;

@Repository
public interface EnseignementRepository extends JpaRepository<Enseignement, Long> {
    List<Enseignement> findByParcoursIdParcoursAndPublieTrueOrderByOrdreAsc(Long idParcours);
    List<Enseignement> findByTypeAndPublieTrueOrderByOrdreAsc(TypeEnseignement type);
    List<Enseignement> findByPublieTrueOrderByOrdreAsc();
    List<Enseignement> findAllByOrderByOrdreAsc();
}
