package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.programme.*;
import sae.jpo_backend.entity.CreneauEvenement;
import sae.jpo_backend.entity.Evenement;
import sae.jpo_backend.entity.Jpo;
import sae.jpo_backend.entity.Salle;
import sae.jpo_backend.entity.enums.TypeEvenement;
import sae.jpo_backend.repository.*;

import java.util.List;

@Service
public class ProgrammeService {

    private final JpoRepository jpoRepository;
    private final SalleRepository salleRepository;
    private final EvenementRepository evenementRepository;
    private final CreneauEvenementRepository creneauRepository;
    private final ReservationCreneauRepository reservationRepository;

    public ProgrammeService(
            JpoRepository jpoRepository,
            SalleRepository salleRepository,
            EvenementRepository evenementRepository,
            CreneauEvenementRepository creneauRepository,
            ReservationCreneauRepository reservationRepository
    ) {
        this.jpoRepository = jpoRepository;
        this.salleRepository = salleRepository;
        this.evenementRepository = evenementRepository;
        this.creneauRepository = creneauRepository;
        this.reservationRepository = reservationRepository;
    }

    // ==================== VUE PUBLIQUE (SANS CAPACITÉS) ====================

    @Transactional(readOnly = true)
    public List<PublicEvenementResponse> getPublicEvenements(Long idJpo, TypeEvenement type) {
        List<Evenement> events = (type != null)
                ? evenementRepository.findByJpoIdJpoAndTypeAndPublieTrue(idJpo, type)
                : evenementRepository.findByJpoIdJpoAndPublieTrue(idJpo);

        return events.stream()
                .map(e -> {
                    List<PublicCreneauResponse> creneaux = creneauRepository
                            .findByEvenementIdEvenementAndActifTrueOrderByHeureDebutAsc(e.getIdEvenement())
                            .stream()
                            .map(PublicCreneauResponse::from)
                            .toList();
                    return PublicEvenementResponse.from(e, creneaux);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public PublicEvenementResponse getPublicEvenementById(Long idEvenement) {
        Evenement e = evenementRepository.findById(idEvenement)
                .filter(ev -> Boolean.TRUE.equals(ev.getPublie()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable."));

        List<PublicCreneauResponse> creneaux = creneauRepository
                .findByEvenementIdEvenementAndActifTrueOrderByHeureDebutAsc(e.getIdEvenement())
                .stream()
                .map(PublicCreneauResponse::from)
                .toList();

        return PublicEvenementResponse.from(e, creneaux);
    }

    @Transactional(readOnly = true)
    public List<Salle> getPublicSalles() {
        return salleRepository.findByActiveTrueOrderByEtageAscNomAsc();
    }

    // ==================== VUE PARTICIPANT CONNECTÉ (AVEC PLACES RESTANTES) ====================

    @Transactional(readOnly = true)
    public List<EvenementDetailResponse> getParticipantProgramme(Long idJpo, TypeEvenement type, Long idUtilisateur) {
        List<Evenement> events = (type != null)
                ? evenementRepository.findByJpoIdJpoAndTypeAndPublieTrue(idJpo, type)
                : evenementRepository.findByJpoIdJpoAndPublieTrue(idJpo);

        return events.stream()
                .map(e -> toDetailResponse(e, idUtilisateur, true))
                .toList();
    }

    // ==================== ADMIN : JPO ====================

    @Transactional
    public Jpo createJpo(JpoRequest request) {
        if (!request.heureFin().isAfter(request.heureDebut())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'heure de fin doit être après l'heure de début.");
        }
        Jpo jpo = new Jpo();
        applyJpoRequest(jpo, request);
        return jpoRepository.save(jpo);
    }

    @Transactional
    public Jpo updateJpo(Long idJpo, JpoRequest request) {
        if (!request.heureFin().isAfter(request.heureDebut())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'heure de fin doit être après l'heure de début.");
        }
        Jpo jpo = jpoRepository.findById(idJpo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "JPO introuvable."));
        applyJpoRequest(jpo, request);
        return jpoRepository.save(jpo);
    }

    private void applyJpoRequest(Jpo jpo, JpoRequest r) {
        jpo.setTitre(r.titre().trim());
        jpo.setDateJpo(r.dateJpo());
        jpo.setHeureDebut(r.heureDebut());
        jpo.setHeureFin(r.heureFin());
        jpo.setLieu(r.lieu());
        jpo.setAdresse(r.adresse());
        jpo.setDescription(r.description());
    }

    // ==================== ADMIN : SALLES ====================

    @Transactional(readOnly = true)
    public List<Salle> getAllSalles() {
        return salleRepository.findAll();
    }

    @Transactional
    public Salle createSalle(SalleRequest request) {
        Salle salle = new Salle();
        salle.setNom(request.nom().trim());
        salle.setDescription(request.description());
        salle.setEtage(request.etage());
        salle.setActive(request.active() != null ? request.active() : true);
        return salleRepository.save(salle);
    }

    @Transactional
    public Salle updateSalle(Long idSalle, SalleRequest request) {
        Salle salle = salleRepository.findById(idSalle)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Salle introuvable."));
        salle.setNom(request.nom().trim());
        salle.setDescription(request.description());
        salle.setEtage(request.etage());
        if (request.active() != null) {
            salle.setActive(request.active());
        }
        return salleRepository.save(salle);
    }

    @Transactional
    public void deleteSalle(Long idSalle) {
        if (!salleRepository.existsById(idSalle)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Salle introuvable.");
        }
        salleRepository.deleteById(idSalle);
    }

    // ==================== ADMIN : ÉVÉNEMENTS ====================

    @Transactional(readOnly = true)
    public List<EvenementDetailResponse> getAdminEvenements(Long idJpo) {
        List<Evenement> events = (idJpo != null)
                ? evenementRepository.findByJpoIdJpo(idJpo)
                : evenementRepository.findAll();
        return events.stream()
                .map(e -> toDetailResponse(e, null, false))
                .toList();
    }

    @Transactional
    public EvenementDetailResponse createEvenement(EvenementRequest request) {
        Evenement e = new Evenement();
        applyEvenementRequest(e, request);
        Evenement saved = evenementRepository.save(e);
        return toDetailResponse(saved, null, false);
    }

    @Transactional
    public EvenementDetailResponse updateEvenement(Long idEvenement, EvenementRequest request) {
        Evenement e = evenementRepository.findById(idEvenement)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable."));
        applyEvenementRequest(e, request);
        Evenement saved = evenementRepository.save(e);
        return toDetailResponse(saved, null, false);
    }

    @Transactional
    public EvenementDetailResponse togglePublie(Long idEvenement, boolean publie) {
        Evenement e = evenementRepository.findById(idEvenement)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable."));
        e.setPublie(publie);
        return toDetailResponse(evenementRepository.save(e), null, false);
    }

    @Transactional
    public void deleteEvenement(Long idEvenement) {
        if (!evenementRepository.existsById(idEvenement)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable.");
        }
        evenementRepository.deleteById(idEvenement);
    }

    private void applyEvenementRequest(Evenement e, EvenementRequest r) {
        Jpo jpo = jpoRepository.findById(r.idJpo())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "JPO introuvable."));

        Salle salle = null;
        if (r.idSalle() != null) {
            salle = salleRepository.findById(r.idSalle())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Salle introuvable."));
        }

        e.setTitre(r.titre().trim());
        e.setDescription(r.description());
        e.setType(r.type());
        e.setIntervenant(r.intervenant());
        e.setPublie(r.publie() != null ? r.publie() : false);
        e.setJpo(jpo);
        e.setSalle(salle);
    }

    // ==================== ADMIN : CRÉNEAUX + DÉTECTION CONFLITS SALLE ====================

    @Transactional
    public CreneauDetailResponse createCreneau(Long idEvenement, CreneauRequest request) {
        Evenement evenement = evenementRepository.findById(idEvenement)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Événement introuvable."));

        validateCreneauHoursAndConflicts(evenement, request, null);

        CreneauEvenement creneau = new CreneauEvenement();
        creneau.setEvenement(evenement);
        applyCreneauRequest(creneau, evenement, request);

        CreneauEvenement saved = creneauRepository.save(creneau);
        return CreneauDetailResponse.from(saved, 0, false);
    }

    @Transactional
    public CreneauDetailResponse updateCreneau(Long idCreneau, CreneauRequest request) {
        CreneauEvenement creneau = creneauRepository.findById(idCreneau)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable."));

        validateCreneauHoursAndConflicts(creneau.getEvenement(), request, idCreneau);
        applyCreneauRequest(creneau, creneau.getEvenement(), request);

        CreneauEvenement saved = creneauRepository.save(creneau);
        long placesPrises = reservationRepository.countByCreneauIdCreneau(saved.getIdCreneau());
        return CreneauDetailResponse.from(saved, placesPrises, false);
    }

    @Transactional
    public void deleteCreneau(Long idCreneau) {
        if (!creneauRepository.existsById(idCreneau)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable.");
        }
        creneauRepository.deleteById(idCreneau);
    }

    private void validateCreneauHoursAndConflicts(Evenement evenement, CreneauRequest request, Long excludeCreneauId) {
        if (!request.heureFin().isAfter(request.heureDebut())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'heure de fin doit être après l'heure de début.");
        }

        if (evenement.getSalle() != null) {
            List<CreneauEvenement> conflits = creneauRepository.findConflitsSalle(
                    evenement.getSalle().getIdSalle(),
                    request.heureDebut(),
                    request.heureFin(),
                    excludeCreneauId
            );
            if (!conflits.isEmpty()) {
                CreneauEvenement premierConflit = conflits.get(0);
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Conflit de salle : la salle " + evenement.getSalle().getNom()
                                + " est déjà occupée par \"" + premierConflit.getEvenement().getTitre()
                                + "\" (" + premierConflit.getHeureDebut() + " - " + premierConflit.getHeureFin() + ")."
                );
            }
        }
    }

    private void applyCreneauRequest(CreneauEvenement creneau, Evenement evenement, CreneauRequest request) {
        creneau.setLibelle(request.libelle());
        creneau.setHeureDebut(request.heureDebut());
        creneau.setHeureFin(request.heureFin());
        creneau.setActif(request.actif() != null ? request.actif() : true);

        // Règle métier : CONFERENCE = illimité (null) ; ATELIER / JEU_INTEGRATION = 10 par défaut
        if (evenement.getType() == TypeEvenement.CONFERENCE) {
            creneau.setCapaciteMax(null);
        } else {
            creneau.setCapaciteMax(request.capaciteMax() != null ? request.capaciteMax() : 10);
        }
    }

    private EvenementDetailResponse toDetailResponse(Evenement e, Long idUtilisateur, boolean onlyActiveCreneaux) {
        List<CreneauEvenement> creneaux = onlyActiveCreneaux
                ? creneauRepository.findByEvenementIdEvenementAndActifTrueOrderByHeureDebutAsc(e.getIdEvenement())
                : creneauRepository.findByEvenementIdEvenementOrderByHeureDebutAsc(e.getIdEvenement());

        List<CreneauDetailResponse> creneauDtos = creneaux.stream()
                .map(c -> {
                    long placesPrises = reservationRepository.countByCreneauIdCreneau(c.getIdCreneau());
                    boolean dejaReserve = idUtilisateur != null
                            && reservationRepository.existsByUtilisateurIdUtilisateurAndCreneauIdCreneau(idUtilisateur, c.getIdCreneau());
                    return CreneauDetailResponse.from(c, placesPrises, dejaReserve);
                })
                .toList();

        return EvenementDetailResponse.from(e, creneauDtos);
    }
}
