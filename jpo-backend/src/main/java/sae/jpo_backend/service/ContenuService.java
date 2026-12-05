package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.contenu.*;
import sae.jpo_backend.entity.Enseignement;
import sae.jpo_backend.entity.Formation;
import sae.jpo_backend.entity.Parcours;
import sae.jpo_backend.entity.Ressource;
import sae.jpo_backend.entity.enums.TypeEnseignement;
import sae.jpo_backend.entity.enums.TypeRessource;
import sae.jpo_backend.repository.EnseignementRepository;
import sae.jpo_backend.repository.FormationRepository;
import sae.jpo_backend.repository.ParcoursRepository;
import sae.jpo_backend.repository.RessourceRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContenuService {

    private final FormationRepository formationRepository;
    private final ParcoursRepository parcoursRepository;
    private final EnseignementRepository enseignementRepository;
    private final RessourceRepository ressourceRepository;

    public ContenuService(
            FormationRepository formationRepository,
            ParcoursRepository parcoursRepository,
            EnseignementRepository enseignementRepository,
            RessourceRepository ressourceRepository
    ) {
        this.formationRepository = formationRepository;
        this.parcoursRepository = parcoursRepository;
        this.enseignementRepository = enseignementRepository;
        this.ressourceRepository = ressourceRepository;
    }

    // ==================== CONSULTATION PUBLIQUE (publie = true) ====================

    @Transactional(readOnly = true)
    public List<FormationResponse> listerFormationsPubliees() {
        return formationRepository.findByPublieTrue().stream()
                .map(FormationResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public FormationDetailResponse detailFormationPubliee(Long idFormation) {
        Formation formation = formationRepository.findById(idFormation)
                .filter(f -> Boolean.TRUE.equals(f.getPublie()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable ou non publiée"));

        List<ParcoursResponse> parcours = parcoursRepository
                .findByFormationIdFormationAndPublieTrue(idFormation).stream()
                .map(p -> {
                    List<EnseignementResponse> enseignements = enseignementRepository
                            .findByParcoursIdParcoursAndPublieTrueOrderByOrdreAsc(p.getIdParcours()).stream()
                            .map(EnseignementResponse::fromEntity)
                            .toList();
                    return ParcoursResponse.fromEntity(p, enseignements);
                })
                .toList();

        List<RessourceResponse> ressources = ressourceRepository
                .findByFormationIdFormationAndPublieTrueOrderByDateAjoutDesc(idFormation).stream()
                .map(RessourceResponse::fromEntity)
                .toList();

        return FormationDetailResponse.fromEntity(formation, parcours, ressources);
    }

    @Transactional(readOnly = true)
    public List<ParcoursResponse> listerParcoursPublies(Long idFormation) {
        List<Parcours> list = (idFormation != null)
                ? parcoursRepository.findByFormationIdFormationAndPublieTrue(idFormation)
                : parcoursRepository.findByPublieTrue();

        return list.stream()
                .map(p -> {
                    List<EnseignementResponse> enseignements = enseignementRepository
                            .findByParcoursIdParcoursAndPublieTrueOrderByOrdreAsc(p.getIdParcours()).stream()
                            .map(EnseignementResponse::fromEntity)
                            .toList();
                    return ParcoursResponse.fromEntity(p, enseignements);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnseignementResponse> listerEnseignementsPublies(Long idParcours, TypeEnseignement type) {
        List<Enseignement> list;
        if (idParcours != null) {
            list = enseignementRepository.findByParcoursIdParcoursAndPublieTrueOrderByOrdreAsc(idParcours);
            if (type != null) {
                list = list.stream().filter(e -> e.getType() == type).toList();
            }
        } else if (type != null) {
            list = enseignementRepository.findByTypeAndPublieTrueOrderByOrdreAsc(type);
        } else {
            list = enseignementRepository.findByPublieTrueOrderByOrdreAsc();
        }
        return list.stream().map(EnseignementResponse::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public List<RessourceResponse> listerRessourcesPubliees(Long idFormation, TypeRessource type) {
        List<Ressource> list;
        if (idFormation != null) {
            list = ressourceRepository.findByFormationIdFormationAndPublieTrueOrderByDateAjoutDesc(idFormation);
            if (type != null) {
                list = list.stream().filter(r -> r.getType() == type).toList();
            }
        } else if (type != null) {
            list = ressourceRepository.findByTypeAndPublieTrue(type);
        } else {
            list = ressourceRepository.findByPublieTrueOrderByDateAjoutDesc();
        }
        return list.stream().map(RessourceResponse::fromEntity).toList();
    }

    // ==================== ADMIN : FORMATIONS ====================

    @Transactional(readOnly = true)
    public List<FormationResponse> adminListerFormations() {
        return formationRepository.findAll().stream()
                .map(FormationResponse::fromEntity)
                .toList();
    }

    @Transactional
    public FormationResponse creerFormation(FormationRequest req) {
        Formation f = new Formation();
        appliquerFormation(f, req);
        return FormationResponse.fromEntity(formationRepository.save(f));
    }

    @Transactional
    public FormationResponse modifierFormation(Long id, FormationRequest req) {
        Formation f = formationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable"));
        appliquerFormation(f, req);
        return FormationResponse.fromEntity(formationRepository.save(f));
    }

    @Transactional
    public FormationResponse togglePublicationFormation(Long id) {
        Formation f = formationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable"));
        f.setPublie(!Boolean.TRUE.equals(f.getPublie()));
        return FormationResponse.fromEntity(formationRepository.save(f));
    }

    @Transactional
    public void supprimerFormation(Long id) {
        if (!formationRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable");
        }
        formationRepository.deleteById(id);
    }

    private void appliquerFormation(Formation f, FormationRequest req) {
        f.setIntitule(req.intitule().trim());
        f.setDescription(req.description());
        f.setObjectifs(req.objectifs());
        f.setCompetences(req.competences());
        f.setDuree(req.duree());
        f.setConditionsAdmission(req.conditionsAdmission());
        f.setDebouches(req.debouches());
        f.setPoursuiteEtudes(req.poursuiteEtudes());
        if (req.publie() != null) {
            f.setPublie(req.publie());
        }
    }

    // ==================== ADMIN : PARCOURS ====================

    @Transactional(readOnly = true)
    public List<ParcoursResponse> adminListerParcours() {
        return parcoursRepository.findAll().stream()
                .map(ParcoursResponse::fromEntity)
                .toList();
    }

    @Transactional
    public ParcoursResponse creerParcours(ParcoursRequest req) {
        Formation formation = formationRepository.findById(req.idFormation())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable"));
        Parcours p = new Parcours();
        p.setFormation(formation);
        p.setIntitule(req.intitule().trim());
        p.setDescription(req.description());
        p.setPublie(Boolean.TRUE.equals(req.publie()));
        return ParcoursResponse.fromEntity(parcoursRepository.save(p));
    }

    @Transactional
    public ParcoursResponse modifierParcours(Long id, ParcoursRequest req) {
        Parcours p = parcoursRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parcours introuvable"));
        Formation formation = formationRepository.findById(req.idFormation())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable"));
        p.setFormation(formation);
        p.setIntitule(req.intitule().trim());
        p.setDescription(req.description());
        if (req.publie() != null) {
            p.setPublie(req.publie());
        }
        return ParcoursResponse.fromEntity(parcoursRepository.save(p));
    }

    @Transactional
    public ParcoursResponse togglePublicationParcours(Long id) {
        Parcours p = parcoursRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parcours introuvable"));
        p.setPublie(!Boolean.TRUE.equals(p.getPublie()));
        return ParcoursResponse.fromEntity(parcoursRepository.save(p));
    }

    @Transactional
    public void supprimerParcours(Long id) {
        if (!parcoursRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Parcours introuvable");
        }
        parcoursRepository.deleteById(id);
    }

    // ==================== ADMIN : ENSEIGNEMENTS ====================

    @Transactional(readOnly = true)
    public List<EnseignementResponse> adminListerEnseignements() {
        return enseignementRepository.findAllByOrderByOrdreAsc().stream()
                .map(EnseignementResponse::fromEntity)
                .toList();
    }

    @Transactional
    public EnseignementResponse creerEnseignement(EnseignementRequest req) {
        Parcours parcours = parcoursRepository.findById(req.idParcours())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parcours introuvable"));
        Enseignement e = new Enseignement();
        e.setParcours(parcours);
        e.setIntitule(req.intitule().trim());
        e.setDescription(req.description());
        e.setType(req.type());
        e.setOrdre(req.ordre() != null ? req.ordre() : 0);
        e.setPublie(Boolean.TRUE.equals(req.publie()));
        return EnseignementResponse.fromEntity(enseignementRepository.save(e));
    }

    @Transactional
    public EnseignementResponse modifierEnseignement(Long id, EnseignementRequest req) {
        Enseignement e = enseignementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enseignement introuvable"));
        Parcours parcours = parcoursRepository.findById(req.idParcours())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parcours introuvable"));
        e.setParcours(parcours);
        e.setIntitule(req.intitule().trim());
        e.setDescription(req.description());
        e.setType(req.type());
        if (req.ordre() != null) {
            e.setOrdre(req.ordre());
        }
        if (req.publie() != null) {
            e.setPublie(req.publie());
        }
        return EnseignementResponse.fromEntity(enseignementRepository.save(e));
    }

    @Transactional
    public EnseignementResponse togglePublicationEnseignement(Long id) {
        Enseignement e = enseignementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enseignement introuvable"));
        e.setPublie(!Boolean.TRUE.equals(e.getPublie()));
        return EnseignementResponse.fromEntity(enseignementRepository.save(e));
    }

    @Transactional
    public void supprimerEnseignement(Long id) {
        if (!enseignementRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Enseignement introuvable");
        }
        enseignementRepository.deleteById(id);
    }

    // ==================== ADMIN : RESSOURCES ====================

    @Transactional(readOnly = true)
    public List<RessourceResponse> adminListerRessources() {
        return ressourceRepository.findAllByOrderByDateAjoutDesc().stream()
                .map(RessourceResponse::fromEntity)
                .toList();
    }

    @Transactional
    public RessourceResponse creerRessource(RessourceRequest req) {
        Ressource r = new Ressource();
        if (req.idFormation() != null) {
            Formation formation = formationRepository.findById(req.idFormation())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable"));
            r.setFormation(formation);
        }
        r.setTitre(req.titre().trim());
        r.setType(req.type());
        r.setUrl(req.url().trim());
        r.setDateAjout(LocalDateTime.now());
        r.setPublie(Boolean.TRUE.equals(req.publie()));
        return RessourceResponse.fromEntity(ressourceRepository.save(r));
    }

    @Transactional
    public RessourceResponse modifierRessource(Long id, RessourceRequest req) {
        Ressource r = ressourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable"));
        if (req.idFormation() != null) {
            Formation formation = formationRepository.findById(req.idFormation())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formation introuvable"));
            r.setFormation(formation);
        } else {
            r.setFormation(null);
        }
        r.setTitre(req.titre().trim());
        r.setType(req.type());
        r.setUrl(req.url().trim());
        if (req.publie() != null) {
            r.setPublie(req.publie());
        }
        return RessourceResponse.fromEntity(ressourceRepository.save(r));
    }

    @Transactional
    public RessourceResponse togglePublicationRessource(Long id) {
        Ressource r = ressourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable"));
        r.setPublie(!Boolean.TRUE.equals(r.getPublie()));
        return RessourceResponse.fromEntity(ressourceRepository.save(r));
    }

    @Transactional
    public void supprimerRessource(Long id) {
        if (!ressourceRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ressource introuvable");
        }
        ressourceRepository.deleteById(id);
    }
}
