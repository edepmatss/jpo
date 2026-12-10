package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.stats.DashboardStatsResponse;
import sae.jpo_backend.dto.stats.VisiteRequest;
import sae.jpo_backend.entity.*;
import sae.jpo_backend.entity.enums.CibleVisite;
import sae.jpo_backend.entity.enums.Role;
import sae.jpo_backend.entity.enums.TypeQuestion;
import sae.jpo_backend.repository.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class StatsService {

    private final StatVisiteRepository statVisiteRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final CentreInteretRepository centreInteretRepository;
    private final JpoRepository jpoRepository;
    private final EvenementRepository evenementRepository;
    private final CreneauEvenementRepository creneauRepository;
    private final ReservationCreneauRepository reservationRepository;
    private final CommentaireRepository commentaireRepository;
    private final FormulaireRepository formulaireRepository;
    private final QuestionRepository questionRepository;
    private final SoumissionRepository soumissionRepository;
    private final ReponseRepository reponseRepository;

    public StatsService(
            StatVisiteRepository statVisiteRepository,
            UtilisateurRepository utilisateurRepository,
            CentreInteretRepository centreInteretRepository,
            JpoRepository jpoRepository,
            EvenementRepository evenementRepository,
            CreneauEvenementRepository creneauRepository,
            ReservationCreneauRepository reservationRepository,
            CommentaireRepository commentaireRepository,
            FormulaireRepository formulaireRepository,
            QuestionRepository questionRepository,
            SoumissionRepository soumissionRepository,
            ReponseRepository reponseRepository
    ) {
        this.statVisiteRepository = statVisiteRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.centreInteretRepository = centreInteretRepository;
        this.jpoRepository = jpoRepository;
        this.evenementRepository = evenementRepository;
        this.creneauRepository = creneauRepository;
        this.reservationRepository = reservationRepository;
        this.commentaireRepository = commentaireRepository;
        this.formulaireRepository = formulaireRepository;
        this.questionRepository = questionRepository;
        this.soumissionRepository = soumissionRepository;
        this.reponseRepository = reponseRepository;
    }

    // ==================== PUBLIC : TRACKING ANTI-DOUBLON ====================

    @Transactional
    public Map<String, Object> enregistrerVisite(VisiteRequest req) {
        Jpo jpo = resolveJpo(req.idJpo());

        boolean dejaCompte = statVisiteRepository.existsByVisitorIdAndCibleAndJpoIdJpo(
                req.visitorId().trim(), req.cible(), jpo.getIdJpo()
        );

        if (dejaCompte) {
            return Map.of("enregistre", false, "message", "Visiteur déjà comptabilisé pour cette cible");
        }

        StatVisite stat = new StatVisite();
        stat.setVisitorId(req.visitorId().trim());
        stat.setCible(req.cible());
        stat.setTypeAppareil(req.typeAppareil());
        stat.setDateVisite(LocalDateTime.now());
        stat.setJpo(jpo);
        statVisiteRepository.save(stat);

        return Map.of("enregistre", true, "message", "Visite enregistrée");
    }

    // ==================== ADMIN : DASHBOARD COMPLET ====================

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats(Long idJpo) {
        Jpo jpo = resolveJpo(idJpo);

        // 1. Fréquentation participants
        long totalInscrits = utilisateurRepository.countByRole(Role.PARTICIPANT);
        long totalPresents = utilisateurRepository.countByRoleAndPresenceTrue(Role.PARTICIPANT);
        long totalAbsents = totalInscrits - totalPresents;
        double tauxPresence = totalInscrits > 0
                ? Math.round((totalPresents * 1000.0) / totalInscrits) / 10.0
                : 0.0;

        DashboardStatsResponse.FrequentationStats frequentation = new DashboardStatsResponse.FrequentationStats(
                totalInscrits, totalPresents, totalAbsents, tauxPresence
        );

        // 2. Visiteurs uniques Site vs Visite Virtuelle 3D + appareils
        long uniquesSite = statVisiteRepository.countByJpoIdJpoAndCible(jpo.getIdJpo(), CibleVisite.SITE);
        long uniques3d = statVisiteRepository.countByJpoIdJpoAndCible(jpo.getIdJpo(), CibleVisite.VISITE_VIRTUELLE);

        Map<String, Long> appareilsSite = toMapAppareils(
                statVisiteRepository.countByTypeAppareil(jpo.getIdJpo(), CibleVisite.SITE)
        );
        Map<String, Long> appareils3d = toMapAppareils(
                statVisiteRepository.countByTypeAppareil(jpo.getIdJpo(), CibleVisite.VISITE_VIRTUELLE)
        );

        DashboardStatsResponse.VisitesStats visites = new DashboardStatsResponse.VisitesStats(
                uniquesSite, uniques3d, appareilsSite, appareils3d
        );

        // 3. Comparaison centres d'intérêt AVANT JPO (inscription) vs APRES JPO (formulaire)
        Map<String, Long> avantMap = new LinkedHashMap<>();
        for (CentreInteret ci : centreInteretRepository.findAll()) {
            avantMap.put(ci.getLibelle(), 0L);
        }
        for (Object[] row : centreInteretRepository.countParticipantsByCentreInteret()) {
            avantMap.put((String) row[0], ((Number) row[1]).longValue());
        }

        Map<String, Long> apresMap = new LinkedHashMap<>();
        long totalSoumissions = 0L;

        Optional<Formulaire> formOpt = formulaireRepository.findFirstByJpoIdJpoAndActifTrue(jpo.getIdJpo());
        if (formOpt.isEmpty()) {
            List<Formulaire> forms = formulaireRepository.findByJpoIdJpo(jpo.getIdJpo());
            if (!forms.isEmpty()) {
                formOpt = Optional.of(forms.get(0));
            }
        }

        if (formOpt.isPresent()) {
            Formulaire form = formOpt.get();
            totalSoumissions = soumissionRepository.countByFormulaireIdFormulaire(form.getIdFormulaire());

            // Cherche la question CHOIX_MULTIPLE correspondant aux centres d'intérêt Après JPO
            List<Question> questions = questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(form.getIdFormulaire());
            for (Question q : questions) {
                if (q.getType() == TypeQuestion.CHOIX_MULTIPLE) {
                    List<Object[]> rep = reponseRepository.countRepartitionChoixByQuestion(q.getIdQuestion());
                    boolean matchesInterets = rep.stream().anyMatch(r -> avantMap.containsKey((String) r[0]));
                    if (matchesInterets) {
                        for (Object[] row : rep) {
                            apresMap.put((String) row[0], ((Number) row[1]).longValue());
                        }
                        break;
                    }
                }
            }
        }

        List<DashboardStatsResponse.ComparaisonInteret> comparaisonInterets = avantMap.entrySet().stream()
                .map(e -> new DashboardStatsResponse.ComparaisonInteret(
                        e.getKey(),
                        e.getValue(),
                        apresMap.getOrDefault(e.getKey(), 0L)
                ))
                .toList();

        // 4. Remplissage des créneaux + Notes moyennes des événements
        List<Evenement> evenements = evenementRepository.findByJpoIdJpo(jpo.getIdJpo());
        List<DashboardStatsResponse.CreneauRemplissage> remplissages = new ArrayList<>();
        List<DashboardStatsResponse.EvenementNoteStats> notesEvenements = new ArrayList<>();

        for (Evenement ev : evenements) {
            List<CreneauEvenement> creneaux = creneauRepository.findByEvenementIdEvenementOrderByHeureDebutAsc(ev.getIdEvenement());
            for (CreneauEvenement c : creneaux) {
                long prises = reservationRepository.countByCreneauIdCreneau(c.getIdCreneau());
                Double taux = (c.getCapaciteMax() != null && c.getCapaciteMax() > 0)
                        ? Math.round((prises * 1000.0) / c.getCapaciteMax()) / 10.0
                        : null;
                remplissages.add(new DashboardStatsResponse.CreneauRemplissage(
                        c.getIdCreneau(),
                        ev.getIdEvenement(),
                        ev.getTitre(),
                        ev.getType(),
                        c.getHeureDebut(),
                        c.getHeureFin(),
                        c.getCapaciteMax(),
                        prises,
                        taux
                ));
            }

            Double moyenne = commentaireRepository.avgNoteByEvenement(ev.getIdEvenement());
            int nbCom = commentaireRepository.findByEvenementIdEvenementOrderByDateCommentaireDesc(ev.getIdEvenement()).size();
            notesEvenements.add(new DashboardStatsResponse.EvenementNoteStats(
                    ev.getIdEvenement(), ev.getTitre(), moyenne, nbCom
            ));
        }

        return new DashboardStatsResponse(
                jpo.getIdJpo(),
                jpo.getTitre(),
                frequentation,
                visites,
                comparaisonInterets,
                remplissages,
                notesEvenements,
                totalSoumissions
        );
    }

    // ==================== ADMIN : EXPORT CSV SYNTHESE ====================

    @Transactional(readOnly = true)
    public String exporterStatsCsv(Long idJpo) {
        DashboardStatsResponse stats = getDashboardStats(idJpo);
        StringBuilder sb = new StringBuilder("\uFEFF");

        sb.append("Indicateur;Valeur\n");
        sb.append("JPO;").append(stats.titreJpo()).append('\n');
        sb.append("Inscrits;").append(stats.frequentation().totalInscrits()).append('\n');
        sb.append("Présents;").append(stats.frequentation().totalPresents()).append('\n');
        sb.append("Absents;").append(stats.frequentation().totalAbsents()).append('\n');
        sb.append("Taux de présence (%);").append(stats.frequentation().tauxPresencePourcent()).append('\n');
        sb.append("Visiteurs uniques Site;").append(stats.visites().visiteursUniquesSite()).append('\n');
        sb.append("Visiteurs uniques Visite Virtuelle 3D;").append(stats.visites().visiteursUniquesVisiteVirtuelle()).append('\n');
        sb.append("Soumissions formulaire satisfaction;").append(stats.totalSoumissionsFormulaire()).append('\n');

        sb.append("\nCentre d'intérêt;Avant JPO;Après JPO\n");
        for (DashboardStatsResponse.ComparaisonInteret ci : stats.comparaisonCentresInteret()) {
            sb.append(ci.libelle()).append(';').append(ci.avantJpo()).append(';').append(ci.apresJpo()).append('\n');
        }

        sb.append("\nÉvénement;Type;Début;Fin;Places prises;Capacité max;Remplissage (%)\n");
        for (DashboardStatsResponse.CreneauRemplissage cr : stats.remplissageCreneaux()) {
            sb.append(cr.titreEvenement()).append(';')
                    .append(cr.typeEvenement()).append(';')
                    .append(cr.heureDebut()).append(';')
                    .append(cr.heureFin()).append(';')
                    .append(cr.placesPrises()).append(';')
                    .append(cr.capaciteMax() != null ? cr.capaciteMax() : "Illimité").append(';')
                    .append(cr.tauxRemplissagePourcent() != null ? cr.tauxRemplissagePourcent() : "-").append('\n');
        }

        return sb.toString();
    }

    // ==================== HELPERS ====================

    private Jpo resolveJpo(Long idJpo) {
        if (idJpo != null) {
            return jpoRepository.findById(idJpo)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "JPO introuvable"));
        }
        return jpoRepository.findFirstByDateJpoGreaterThanEqualOrderByDateJpoAsc(LocalDate.now())
                .orElseGet(() -> jpoRepository.findAll().stream()
                        .reduce((first, second) -> second)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Aucune JPO configurée")));
    }

    private Map<String, Long> toMapAppareils(List<Object[]> rows) {
        Map<String, Long> map = new LinkedHashMap<>();
        for (Object[] row : rows) {
            String key = row[0] != null ? row[0].toString() : "NON_SPECIFIE";
            map.put(key, ((Number) row[1]).longValue());
        }
        return map;
    }
}
