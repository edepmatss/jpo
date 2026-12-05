package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Ressource;
import sae.jpo_backend.entity.enums.TypeRessource;

import java.util.List;

@Repository
public interface RessourceRepository extends JpaRepository<Ressource, Long> {
    List<Ressource> findByPublieTrueOrderByDateAjoutDesc();
    List<Ressource> findByFormationIdFormationAndPublieTrueOrderByDateAjoutDesc(Long idFormation);
    List<Ressource> findByTypeAndPublieTrue(TypeRessource type);
    List<Ressource> findAllByOrderByDateAjoutDesc();
}
