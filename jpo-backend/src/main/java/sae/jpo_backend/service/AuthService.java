package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.auth.*;
import sae.jpo_backend.entity.CentreInteret;
import sae.jpo_backend.entity.Utilisateur;
import sae.jpo_backend.entity.enums.Role;
import sae.jpo_backend.entity.enums.StatutInscription;
import sae.jpo_backend.repository.CentreInteretRepository;
import sae.jpo_backend.repository.UtilisateurRepository;
import sae.jpo_backend.security.JwtService;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UtilisateurRepository utilisateurRepository;
    private final CentreInteretRepository centreInteretRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    public AuthService(
            UtilisateurRepository utilisateurRepository,
            CentreInteretRepository centreInteretRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.centreInteretRepository = centreInteretRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    @Transactional
    public Map<String, Object> register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (utilisateurRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un compte existe déjà avec cette adresse email.");
        }

        Utilisateur user = new Utilisateur();
        user.setNom(request.nom().trim());
        user.setPrenom(request.prenom().trim());
        user.setEmail(email);
        user.setMotDePasse(passwordEncoder.encode(request.motDePasse()));
        user.setRole(Role.PARTICIPANT);
        user.setEmailVerifie(false);
        user.setStatutInscription(StatutInscription.EN_ATTENTE);
        user.setPresence(false);
        user.setActif(true);

        String verificationToken = UUID.randomUUID().toString();
        user.setTokenVerification(verificationToken);
        user.setTokenExpiration(LocalDateTime.now().plusHours(24));
        user.setQrCodeToken(UUID.randomUUID().toString());

        if (request.centreInteretIds() != null && !request.centreInteretIds().isEmpty()) {
            List<CentreInteret> interets = centreInteretRepository.findAllById(request.centreInteretIds());
            user.setCentresInteret(new HashSet<>(interets));
        }

        utilisateurRepository.save(user);
        emailService.sendVerificationEmail(user.getEmail(), user.getPrenom(), verificationToken);

        return Map.of(
                "message", "Inscription enregistrée ! Vérifiez votre boîte mail pour activer votre compte."
        );
    }

    @Transactional
    public Map<String, Object> verifyEmail(String token) {
        Utilisateur user = utilisateurRepository.findByTokenVerification(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lien de vérification invalide."));

        if (user.getTokenExpiration() == null || user.getTokenExpiration().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce lien de vérification a expiré.");
        }

        user.setEmailVerifie(true);
        user.setStatutInscription(StatutInscription.VALIDEE);
        user.setTokenVerification(null);
        user.setTokenExpiration(null);
        utilisateurRepository.save(user);

        return Map.of("message", "Adresse email vérifiée ! Vous pouvez maintenant vous connecter.");
    }

    @Transactional
    public Map<String, Object> loginParticipant(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        Utilisateur user = utilisateurRepository.findByEmailAndActifTrue(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect."));

        if (!passwordEncoder.matches(request.motDePasse(), user.getMotDePasse())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect.");
        }

        if (!Boolean.TRUE.equals(user.getEmailVerifie())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Veuillez d'abord vérifier votre adresse email.");
        }

        return generateAndSend2fa(user);
    }

    @Transactional
    public Map<String, Object> loginAdmin(AdminLoginRequest request) {
        Utilisateur admin = utilisateurRepository.findByIdentifiantAndActifTrue(request.identifiant().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identifiant ou mot de passe incorrect."));

        if (admin.getRole() != Role.ADMIN || !passwordEncoder.matches(request.motDePasse(), admin.getMotDePasse())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Identifiant ou mot de passe incorrect.");
        }

        return generateAndSend2fa(admin);
    }

    @Transactional
    public AuthResponse verify2fa(Verify2faRequest request) {
        String key = request.emailOuIdentifiant().trim();
        Utilisateur user = utilisateurRepository.findByEmailAndActifTrue(key.toLowerCase())
                .or(() -> utilisateurRepository.findByIdentifiantAndActifTrue(key))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur introuvable."));

        if (user.getCode2fa() == null
                || !user.getCode2fa().equals(request.code().trim())
                || user.getCode2faExpiration() == null
                || user.getCode2faExpiration().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Code 2FA invalide ou expiré.");
        }

        user.setCode2fa(null);
        user.setCode2faExpiration(null);
        utilisateurRepository.save(user);

        String jwt = jwtService.generateToken(user, request.seRappelerDeMoi());
        return new AuthResponse(jwt, UserProfileResponse.from(user));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(Long idUtilisateur) {
        Utilisateur user = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        return UserProfileResponse.from(user);
    }

    @Transactional
    public Map<String, Object> changePassword(Long idUtilisateur, ChangePasswordRequest request) {
        Utilisateur user = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));

        if (!passwordEncoder.matches(request.ancienMotDePasse(), user.getMotDePasse())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'ancien mot de passe est incorrect.");
        }

        user.setMotDePasse(passwordEncoder.encode(request.nouveauMotDePasse()));
        utilisateurRepository.save(user);

        return Map.of("message", "Mot de passe modifié avec succès.");
    }

    private Map<String, Object> generateAndSend2fa(Utilisateur user) {
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        user.setCode2fa(code);
        user.setCode2faExpiration(LocalDateTime.now().plusMinutes(10));
        utilisateurRepository.save(user);

        emailService.send2faCodeEmail(user.getEmail(), user.getPrenom(), code);

        return Map.of(
                "requires2fa", true,
                "message", "Un code de vérification à 6 chiffres a été envoyé par email."
        );
    }
}
