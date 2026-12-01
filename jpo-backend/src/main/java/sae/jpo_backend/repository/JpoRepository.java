package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Jpo;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface JpoRepository extends JpaRepository<Jpo, Long> {
    Optional<Jpo> findFirstByDateJpoGreaterThanEqualOrderByDateJpoAsc(LocalDate date);
}
