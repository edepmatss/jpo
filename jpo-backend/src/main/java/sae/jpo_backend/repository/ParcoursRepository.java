package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Parcours;

import java.util.List;

@Repository
public interface ParcoursRepository extends JpaRepository<Parcours, Long> {
    List<Parcours> findByPublieTrue();
    List<Parcours> findByFormationIdFormation(Long idFormation);
    List<Parcours> findByFormationIdFormationAndPublieTrue(Long idFormation);
}
