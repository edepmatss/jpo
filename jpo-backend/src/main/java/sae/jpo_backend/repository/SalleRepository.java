package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Salle;

import java.util.List;
import java.util.Optional;

@Repository
public interface SalleRepository extends JpaRepository<Salle, Long> {
    List<Salle> findByActiveTrueOrderByEtageAscNomAsc();
    List<Salle> findByEtageAndActiveTrue(String etage);
    Optional<Salle> findByNomIgnoreCase(String nom);
}
