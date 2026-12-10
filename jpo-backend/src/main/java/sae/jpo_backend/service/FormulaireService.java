package sae.jpo_backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import sae.jpo_backend.dto.formulaire.*;
import sae.jpo_backend.entity.*;
import sae.jpo_backend.entity.enums.TypeQuestion;
import sae.jpo_backend.repository.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FormulaireService {

    private final FormulaireRepository formulaireRepository;
    private final QuestionRepository questionRepository;
    private final ChoixRepository choixRepository;
    private final SoumissionRepository soumissionRepository;
    private final ReponseRepository reponseRepository;
    private final JpoRepository jpoRepository;

    public FormulaireService(
            FormulaireRepository formulaireRepository,
            QuestionRepository questionRepository,
            ChoixRepository choixRepository,
            SoumissionRepository soumissionRepository,
            ReponseRepository reponseRepository,
            JpoRepository jpoRepository
    ) {
        this.formulaireRepository = formulaireRepository;
        this.questionRepository = questionRepository;
        this.choixRepository = choixRepository;
        this.soumissionRepository = soumissionRepository;
        this.reponseRepository = reponseRepository;
        this.jpoRepository = jpoRepository;
    }

    // ==================== PARTICIPANT ====================

    @Transactional(readOnly = true)
    public FormulaireParticipantResponse getFormulaireCourantPourParticipant(Utilisateur utilisateur) {
        Optional<Jpo> jpoOpt = jpoRepository.findFirstByDateJpoGreaterThanEqualOrderByDateJpoAsc(LocalDate.now());
        if (jpoOpt.isEmpty()) {
            List<Jpo> all = jpoRepository.findAll();
            if (all.isEmpty()) {
                return new FormulaireParticipantResponse(false, false, "Aucune JPO configurée.", null);
            }
            jpoOpt = Optional.of(all.get(all.size() - 1));
        }

        Optional<Formulaire> formOpt = formulaireRepository.findFirstByJpoIdJpoAndActifTrue(jpoOpt.get().getIdJpo());
        if (formOpt.isEmpty()) {
            return new FormulaireParticipantResponse(false, false, "Aucun formulaire de satisfaction n'est actif actuellement.", null);
        }

        Formulaire formulaire = formOpt.get();
        boolean dejaRepondu = soumissionRepository.existsByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(
                formulaire.getIdFormulaire(), utilisateur.getIdUtilisateur()
        );

        if (!Boolean.TRUE.equals(utilisateur.getPresence())) {
            return new FormulaireParticipantResponse(
                    false,
                    dejaRepondu,
                    "Votre présence doit être validée par scan QR le jour de la JPO pour accéder au formulaire.",
                    null
            );
        }

        if (dejaRepondu) {
            return new FormulaireParticipantResponse(
                    false,
                    true,
                    "Merci ! Vous avez déjà répondu au formulaire de satisfaction.",
                    null
            );
        }

        return new FormulaireParticipantResponse(
                true,
                false,
                "Formulaire accessible.",
                buildDetail(formulaire)
        );
    }

    @Transactional
    public SoumissionResponse soumettreReponses(Long idFormulaire, Utilisateur participant, SoumissionRequest req) {
        if (!Boolean.TRUE.equals(participant.getPresence())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Votre présence à la JPO doit être validée avant de soumettre le formulaire"
            );
        }

        Formulaire formulaire = formulaireRepository.findById(idFormulaire)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable"));

        if (!Boolean.TRUE.equals(formulaire.getActif())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce formulaire n'est pas actif");
        }

        LocalDateTime now = LocalDateTime.now();
        if (formulaire.getDateOuverture() != null && now.isBefore(formulaire.getDateOuverture())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce formulaire n'est pas encore ouvert");
        }
        if (formulaire.getDateFermeture() != null && now.isAfter(formulaire.getDateFermeture())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce formulaire est clôturé");
        }

        if (soumissionRepository.existsByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(
                idFormulaire, participant.getIdUtilisateur()
        )) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Vous avez déjà répondu à ce formulaire");
        }

        List<Question> questions = questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(idFormulaire);
        Map<Long, Question> questionMap = questions.stream()
                .collect(Collectors.toMap(Question::getIdQuestion, q -> q));

        // Vérifier les questions obligatoires
        Set<Long> answeredQuestionIds = req.reponses().stream()
                .map(ReponseItemRequest::idQuestion)
                .collect(Collectors.toSet());

        for (Question q : questions) {
            if (Boolean.TRUE.equals(q.getObligatoire()) && !answeredQuestionIds.contains(q.getIdQuestion())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La question obligatoire '" + q.getIntitule() + "' doit recevoir une réponse"
                );
            }
        }

        Soumission soumission = new Soumission();
        soumission.setFormulaire(formulaire);
        soumission.setUtilisateur(participant);
        soumission.setDateSoumission(now);
        soumission = soumissionRepository.save(soumission);

        List<Reponse> savedReponses = new ArrayList<>();

        for (ReponseItemRequest item : req.reponses()) {
            Question question = questionMap.get(item.idQuestion());
            if (question == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La question " + item.idQuestion() + " n'appartient pas à ce formulaire"
                );
            }

            switch (question.getType()) {
                case NOTE -> {
                    if (item.valeurNumerique() == null
                            || item.valeurNumerique().compareTo(BigDecimal.ONE) < 0
                            || item.valeurNumerique().compareTo(BigDecimal.valueOf(5)) > 0) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "La question '" + question.getIntitule() + "' attend une note entre 1 et 5"
                        );
                    }
                    Reponse r = new Reponse();
                    r.setSoumission(soumission);
                    r.setQuestion(question);
                    r.setValeurNumerique(item.valeurNumerique());
                    savedReponses.add(reponseRepository.save(r));
                }
                case TEXTE_LIBRE, OUI_NON -> {
                    if (item.valeurTexte() == null || item.valeurTexte().isBlank()) {
                        if (Boolean.TRUE.equals(question.getObligatoire())) {
                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "La question '" + question.getIntitule() + "' attend une réponse texte"
                            );
                        }
                        continue;
                    }
                    Reponse r = new Reponse();
                    r.setSoumission(soumission);
                    r.setQuestion(question);
                    r.setValeurTexte(item.valeurTexte().trim());
                    savedReponses.add(reponseRepository.save(r));
                }
                case CHOIX_UNIQUE -> {
                    if (item.idChoix() == null) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "La question '" + question.getIntitule() + "' attend un idChoix"
                        );
                    }
                    Choix choix = choixRepository.findById(item.idChoix())
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choix introuvable : " + item.idChoix()));
                    if (!choix.getQuestion().getIdQuestion().equals(question.getIdQuestion())) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ce choix n'appartient pas à cette question");
                    }
                    Reponse r = new Reponse();
                    r.setSoumission(soumission);
                    r.setQuestion(question);
                    r.setChoix(choix);
                    savedReponses.add(reponseRepository.save(r));
                }
                case CHOIX_MULTIPLE -> {
                    if (item.idsChoix() == null || item.idsChoix().isEmpty()) {
                        if (Boolean.TRUE.equals(question.getObligatoire())) {
                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "La question '" + question.getIntitule() + "' attend au moins un choix dans idsChoix"
                            );
                        }
                        continue;
                    }
                    for (Long idChoix : new LinkedHashSet<>(item.idsChoix())) {
                        Choix choix = choixRepository.findById(idChoix)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choix introuvable : " + idChoix));
                        if (!choix.getQuestion().getIdQuestion().equals(question.getIdQuestion())) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le choix " + idChoix + " n'appartient pas à cette question");
                        }
                        Reponse r = new Reponse();
                        r.setSoumission(soumission);
                        r.setQuestion(question);
                        r.setChoix(choix);
                        savedReponses.add(reponseRepository.save(r));
                    }
                }
            }
        }

        return SoumissionResponse.fromEntity(soumission, savedReponses);
    }

    // ==================== ADMIN : FORMULAIRES ====================

    @Transactional(readOnly = true)
    public List<FormulaireDetailResponse> adminListerFormulaires() {
        return formulaireRepository.findAll().stream()
                .map(this::buildDetail)
                .toList();
    }

    @Transactional(readOnly = true)
    public FormulaireDetailResponse adminDetailFormulaire(Long idFormulaire) {
        Formulaire f = formulaireRepository.findById(idFormulaire)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable"));
        return buildDetail(f);
    }

    @Transactional
    public FormulaireDetailResponse creerFormulaire(FormulaireRequest req) {
        Jpo jpo = jpoRepository.findById(req.idJpo())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "JPO introuvable"));

        Formulaire f = new Formulaire();
        f.setJpo(jpo);
        f.setTitre(req.titre().trim());
        f.setActif(Boolean.TRUE.equals(req.actif()));
        f.setDateOuverture(req.dateOuverture());
        f.setDateFermeture(req.dateFermeture());

        return buildDetail(formulaireRepository.save(f));
    }

    @Transactional
    public FormulaireDetailResponse modifierFormulaire(Long idFormulaire, FormulaireRequest req) {
        Formulaire f = formulaireRepository.findById(idFormulaire)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable"));
        Jpo jpo = jpoRepository.findById(req.idJpo())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "JPO introuvable"));

        f.setJpo(jpo);
        f.setTitre(req.titre().trim());
        if (req.actif() != null) {
            f.setActif(req.actif());
        }
        f.setDateOuverture(req.dateOuverture());
        f.setDateFermeture(req.dateFermeture());

        return buildDetail(formulaireRepository.save(f));
    }

    @Transactional
    public FormulaireDetailResponse toggleActif(Long idFormulaire) {
        Formulaire f = formulaireRepository.findById(idFormulaire)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable"));
        f.setActif(!Boolean.TRUE.equals(f.getActif()));
        return buildDetail(formulaireRepository.save(f));
    }

    @Transactional
    public void supprimerFormulaire(Long idFormulaire) {
        if (!formulaireRepository.existsById(idFormulaire)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable");
        }
        formulaireRepository.deleteById(idFormulaire);
    }

    // ==================== ADMIN : QUESTIONS & CHOIX ====================

    @Transactional
    public QuestionResponse ajouterQuestion(Long idFormulaire, QuestionRequest req) {
        Formulaire f = formulaireRepository.findById(idFormulaire)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable"));

        Question q = new Question();
        q.setFormulaire(f);
        q.setIntitule(req.intitule().trim());
        q.setType(req.type());
        q.setOrdre(req.ordre() != null ? req.ordre() : 0);
        q.setObligatoire(Boolean.TRUE.equals(req.obligatoire()));
        q = questionRepository.save(q);

        List<ChoixResponse> choixList = new ArrayList<>();
        if (req.choixInitiaux() != null) {
            int i = 1;
            for (String libelle : req.choixInitiaux()) {
                if (libelle != null && !libelle.isBlank()) {
                    Choix c = new Choix();
                    c.setQuestion(q);
                    c.setLibelle(libelle.trim());
                    c.setOrdre(i++);
                    choixList.add(ChoixResponse.fromEntity(choixRepository.save(c)));
                }
            }
        }

        return QuestionResponse.fromEntity(q, choixList);
    }

    @Transactional
    public QuestionResponse modifierQuestion(Long idQuestion, QuestionRequest req) {
        Question q = questionRepository.findById(idQuestion)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question introuvable"));

        q.setIntitule(req.intitule().trim());
        q.setType(req.type());
        if (req.ordre() != null) {
            q.setOrdre(req.ordre());
        }
        if (req.obligatoire() != null) {
            q.setObligatoire(req.obligatoire());
        }
        q = questionRepository.save(q);

        List<ChoixResponse> choix = choixRepository.findByQuestionIdQuestionOrderByOrdreAsc(idQuestion)
                .stream().map(ChoixResponse::fromEntity).toList();
        return QuestionResponse.fromEntity(q, choix);
    }

    @Transactional
    public void supprimerQuestion(Long idQuestion) {
        if (!questionRepository.existsById(idQuestion)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Question introuvable");
        }
        questionRepository.deleteById(idQuestion);
    }

    @Transactional
    public ChoixResponse ajouterChoix(Long idQuestion, ChoixRequest req) {
        Question q = questionRepository.findById(idQuestion)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question introuvable"));

        Choix c = new Choix();
        c.setQuestion(q);
        c.setLibelle(req.libelle().trim());
        c.setOrdre(req.ordre() != null ? req.ordre() : 0);
        return ChoixResponse.fromEntity(choixRepository.save(c));
    }

    @Transactional
    public ChoixResponse modifierChoix(Long idChoix, ChoixRequest req) {
        Choix c = choixRepository.findById(idChoix)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Choix introuvable"));

        c.setLibelle(req.libelle().trim());
        if (req.ordre() != null) {
            c.setOrdre(req.ordre());
        }
        return ChoixResponse.fromEntity(choixRepository.save(c));
    }

    @Transactional
    public void supprimerChoix(Long idChoix) {
        if (!choixRepository.existsById(idChoix)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Choix introuvable");
        }
        choixRepository.deleteById(idChoix);
    }

    // ==================== ADMIN : RESULTATS & EXPORT CSV ====================

    @Transactional(readOnly = true)
    public List<SoumissionResponse> listerSoumissions(Long idFormulaire) {
        if (!formulaireRepository.existsById(idFormulaire)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable");
        }
        return soumissionRepository.findByFormulaireIdFormulaireOrderByDateSoumissionDesc(idFormulaire).stream()
                .map(s -> SoumissionResponse.fromEntity(s, reponseRepository.findBySoumissionIdSoumission(s.getIdSoumission())))
                .toList();
    }

    @Transactional(readOnly = true)
    public FormulaireResultatsResponse consulterResultats(Long idFormulaire) {
        Formulaire f = formulaireRepository.findById(idFormulaire)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable"));

        long totalSoumissions = soumissionRepository.countByFormulaireIdFormulaire(idFormulaire);
        List<Question> questions = questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(idFormulaire);

        List<FormulaireResultatsResponse.QuestionStats> stats = questions.stream().map(q -> {
            Double noteMoyenne = null;
            Map<String, Long> repartition = new LinkedHashMap<>();
            List<String> textes = List.of();

            if (q.getType() == TypeQuestion.NOTE) {
                noteMoyenne = reponseRepository.avgNoteByQuestion(q.getIdQuestion());
            } else if (q.getType() == TypeQuestion.CHOIX_UNIQUE || q.getType() == TypeQuestion.CHOIX_MULTIPLE) {
                for (Object[] row : reponseRepository.countRepartitionChoixByQuestion(q.getIdQuestion())) {
                    repartition.put((String) row[0], ((Number) row[1]).longValue());
                }
            } else {
                textes = reponseRepository.findByQuestionIdQuestion(q.getIdQuestion()).stream()
                        .map(Reponse::getValeurTexte)
                        .filter(Objects::nonNull)
                        .toList();
            }

            return new FormulaireResultatsResponse.QuestionStats(
                    q.getIdQuestion(), q.getIntitule(), q.getType(), noteMoyenne, repartition, textes
            );
        }).toList();

        return new FormulaireResultatsResponse(f.getIdFormulaire(), f.getTitre(), totalSoumissions, stats);
    }

    @Transactional(readOnly = true)
    public String exporterResultatsCsv(Long idFormulaire) {
        if (!formulaireRepository.existsById(idFormulaire)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Formulaire introuvable");
        }

        List<Question> questions = questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(idFormulaire);
        List<Soumission> soumissions = soumissionRepository.findByFormulaireIdFormulaireOrderByDateSoumissionDesc(idFormulaire);

        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("Date;Nom;Prénom;Email");
        for (Question q : questions) {
            sb.append(';').append(csvEscape(q.getIntitule()));
        }
        sb.append('\n');

        for (Soumission s : soumissions) {
            List<Reponse> reponses = reponseRepository.findBySoumissionIdSoumission(s.getIdSoumission());
            Map<Long, List<Reponse>> byQuestion = reponses.stream()
                    .collect(Collectors.groupingBy(r -> r.getQuestion().getIdQuestion()));

            sb.append(csvEscape(s.getDateSoumission().toString())).append(';')
                    .append(csvEscape(s.getUtilisateur().getNom())).append(';')
                    .append(csvEscape(s.getUtilisateur().getPrenom())).append(';')
                    .append(csvEscape(s.getUtilisateur().getEmail()));

            for (Question q : questions) {
                List<Reponse> qReps = byQuestion.getOrDefault(q.getIdQuestion(), List.of());
                String cell = qReps.stream().map(r -> {
                    if (r.getChoix() != null) return r.getChoix().getLibelle();
                    if (r.getValeurNumerique() != null) return r.getValeurNumerique().toPlainString();
                    return r.getValeurTexte() != null ? r.getValeurTexte() : "";
                }).collect(Collectors.joining(" | "));
                sb.append(';').append(csvEscape(cell));
            }
            sb.append('\n');
        }

        return sb.toString();
    }

    // ==================== HELPERS ====================

    private FormulaireDetailResponse buildDetail(Formulaire f) {
        List<QuestionResponse> questions = questionRepository
                .findByFormulaireIdFormulaireOrderByOrdreAsc(f.getIdFormulaire()).stream()
                .map(q -> {
                    List<ChoixResponse> choix = choixRepository
                            .findByQuestionIdQuestionOrderByOrdreAsc(q.getIdQuestion()).stream()
                            .map(ChoixResponse::fromEntity)
                            .toList();
                    return QuestionResponse.fromEntity(q, choix);
                })
                .toList();

        return FormulaireDetailResponse.fromEntity(f, questions);
    }

    private String csvEscape(String value) {
        if (value == null) return "";
        String escaped = value.replace("\"", "\"\"");
        if (escaped.contains(";") || escaped.contains("\"") || escaped.contains("\n")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }
}