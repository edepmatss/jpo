package sae.jpo_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.entity.enums.Role;
import sae.jpo_backend.entity.enums.StatutInscription;

import java.util.List;
import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    // Authentification participant (email) et admin (identifiant)
    Optional<Utilisateur> findByEmail(String email);
    Optional<Utilisateur> findByEmailAndActifTrue(String email);
    Optional<Utilisateur> findByIdentifiantAndActifTrue(String identifiant);
    boolean existsByEmail(String email);
    boolean existsByIdentifiant(String identifiant);

    // Vérification email & scan QR Code le jour J
    Optional<Utilisateur> findByTokenVerification(String tokenVerification);
    Optional<Utilisateur> findByQrCodeToken(String qrCodeToken);

    // Gestion & recherche admin (BAC-05)
    List<Utilisateur> findByRole(Role role);
    List<Utilisateur> findByRoleAndStatutInscription(Role role, StatutInscription statutInscription);
    List<Utilisateur> findByRoleAndPresenceTrue(Role role);
    List<Utilisateur> findByRoleAndNomContainingIgnoreCaseOrRoleAndPrenomContainingIgnoreCase(
            Role role1, String nom, Role role2, String prenom
    );

    // Statistiques fréquentation & taux de présence (BAC-10)
    long countByRole(Role role);
    long countByRoleAndStatutInscription(Role role, StatutInscription statutInscription);
    long countByRoleAndPresenceTrue(Role role);
}
