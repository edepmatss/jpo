package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.StatVisite;
import sae.jpo_backend.entity.enums.CibleVisite;

import java.util.List;

@Repository
public interface StatVisiteRepository extends JpaRepository<StatVisite, Long> {
    // Anti-doublon : vérifie si ce visitorId a déjà été compté pour cette cible (SITE ou VISITE_VIRTUELLE)
    boolean existsByVisitorIdAndCibleAndJpoIdJpo(String visitorId, CibleVisite cible, Long idJpo);

    // Dashboard admin (BAC-10) : nombre de visiteurs uniques Site vs Visite Virtuelle 3D
    long countByJpoIdJpoAndCible(Long idJpo, CibleVisite cible);

    // Répartition par type d'appareil (Smartphone, Ordinateur, Tablette...)
    @Query("""
            SELECT s.typeAppareil, COUNT(s)
            FROM StatVisite s
            WHERE s.jpo.idJpo = :idJpo AND s.cible = :cible
            GROUP BY s.typeAppareil
            ORDER BY COUNT(s) DESC
            """)
    List<Object[]> countByTypeAppareil(@Param("idJpo") Long idJpo, @Param("cible") CibleVisite cible);
}
