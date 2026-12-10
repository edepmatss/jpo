package sae.jpo_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import sae.jpo_backend.entity.Choix;
import sae.jpo_backend.entity.Formulaire;
import sae.jpo_backend.entity.Question;
import sae.jpo_backend.entity.Soumission;
import sae.jpo_backend.entity.Reponse;
import sae.jpo_backend.repository.ChoixRepository;
import sae.jpo_backend.repository.FormulaireRepository;
import sae.jpo_backend.repository.QuestionRepository;
import sae.jpo_backend.repository.SoumissionRepository;
import sae.jpo_backend.repository.ReponseRepository;
import java.util.Date;

import java.util.List;

@Service
public class FormulaireService {
    private final FormulaireRepository formulaireRepository;
    private final QuestionRepository questionRepository;
    private final ChoixRepository choixRepository;
    private final SoumissionRepository soumissionRepository;
    private final ReponseRepository reponseRepository;

    @Autowired
    public FormulaireService(FormulaireRepository formulaireRepository, QuestionRepository questionRepository,
                             ChoixRepository choixRepository, SoumissionRepository soumissionRepository, ReponseRepository reponseRepository) {
        this.formulaireRepository = formulaireRepository;
        this.questionRepository = questionRepository;
        this.choixRepository = choixRepository;
        this.soumissionRepository = soumissionRepository;
        this.reponseRepository = reponseRepository;
    }

    //ACCES ADMIN SEULEMENT

    //-------------------CREATION----------------------------
    public Formulaire saveFormulaire(String titre, Boolean isactif, Long jpoIdJpo) {
        //creation du formulaire
        Formulaire form = new Formulaire();
        form.setTitre(titre);
        form.setActif(isactif);
        form.setJpo(jpoIdJpo);
        //définir la date d'aujourd'hui
        java.util.Date today = new java.util.Date();
        form.setDateOuverture(today);
        return formulaireRepository.save(formulaire);
    }

    //creation des questions et choix
    public Question saveQuestion(String intitule, String type, Long ordre, Boolean isobligatoire, Long formulaireId) {
        //creation de la question
        Question question = new Question();
        question.setIntitule(intitule);
        question.setType(type);
        question.setOrdre(ordre);
        question.setObligatoire(isobligatoire);
        //recupération et ajout du formulaire correspondant
        question.setFormulaire(formulaireRepository.findById(formulaireId).orElse(null));

        return questionRepository.save(question);
    }

    //creation des choix
    public Choix saveChoix(String libelle, Long ordre, Long questionId) {
        //creation du choix
        Choix choix = new Choix();
        choix.setLibelle(libelle);
        choix.setOrdre(ordre);
        //recupération et ajout de la question correspondante
        choix.setQuestion(questionRepository.findById(questionId).orElse(null));

        return choixRepository.save(choix);
    }

    //activation et desactivation des formulaires
    public void activateFormulaire(Long idFormulaire) {
        Formulaire formulaire = formulaireRepository.findById(idFormulaire).orElse(null);
        if (formulaire != null) {
            formulaire.setActif(true);
            formulaireRepository.save(formulaire);
        }
    }

    public void deactivateFormulaire(Long idFormulaire) {
        Formulaire formulaire = formulaireRepository.findById(idFormulaire).orElse(null);
        if (formulaire != null) {
            formulaire.setActif(false);
            formulaireRepository.save(formulaire);
        }
    }

    //verification que l'user a repondu au formulaire
    public boolean hasUserSubmittedForm(Long idFormulaire, Long idUtilisateur) {
        return soumissionRepository.existsByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(idFormulaire, idUtilisateur);
    }

    //-------------------LECTURE----------------------------
    public Formulaire getFormulaireById(Long id) {
        return formulaireRepository.findById(id).orElse(null);
    }

    public List<Formulaire> getFormulairesByJpoId(Long jpoId) {
        return formulaireRepository.findByJpoId(jpoId);
    }

    public List<Question> getQuestionsByFormulaireId(Long formulaireId) {
        return questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(formulaireId);
    }

    public List<Choix> getChoixByQuestionId(Long questionId) {
        return choixRepository.findByQuestionIdQuestionOrderByOrdreAsc(questionId);
    }

    public List<Soumission> getSoumissionsByFormulaireId(Long formulaireId) {
        return soumissionRepository.findByFormulaireIdFormulaireOrderByDateSoumissionDesc(formulaireId);
    }

    public Soumission getSoumissionByFormulaireAndUtilisateur(Long idFormulaire, Long idUtilisateur) {
        return soumissionRepository.findByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(idFormulaire, idUtilisateur)
                .orElse(null);
    }

    //-----------------------SUPPRESSION------------------------------
    //supprimer un formulaire et toutes ses questions, choix, soumissions et réponses associées
    public void deleteFormulaire(Long idFormulaire) {
        soumissionRepository.deleteAll(soumissionRepository.findByFormulaireIdFormulaireOrderByDateSoumissionDesc(idFormulaire));
        reponseRepository.deleteAll(reponseRepository.findByFormulaireIdFormulaire(idFormulaire));
        choixRepository.deleteAll(choixRepository.findByFormulaireIdFormulaire(idFormulaire));
        questionRepository.deleteAll(questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(idFormulaire));
        formulaireRepository.deleteById(idFormulaire);
    }

    //supprimer une question et tous ses choix et réponses associées
    public void deleteQuestion(Long idQuestion) {
        reponseRepository.deleteAll(reponseRepository.findByQuestionIdQuestion(idQuestion));
        choixRepository.deleteAll(choixRepository.findByQuestionIdQuestionOrderByOrdreAsc(idQuestion));
        questionRepository.deleteById(idQuestion);
    }

    //supprimer un choix et toutes ses réponses associées
    public void deleteChoix(Long idChoix) {
        reponseRepository.deleteAll(reponseRepository.findByChoixIdChoix(idChoix));
        choixRepository.deleteById(idChoix);
    }

    //supprimer une soumission et toutes ses réponses associées
    public void deleteSoumission(Long idSoumission) {
        reponseRepository.deleteAll(reponseRepository.findBySoumissionIdSoumission(idSoumission));
        soumissionRepository.deleteById(idSoumission);
    }


    //-----------------------MODIFICATION------------------------------
    //modifier un formulaire
    public Formulaire updateFormulaire(Long idFormulaire, String titre, Boolean isactif) {
        Formulaire formulaire = formulaireRepository.findById(idFormulaire).orElse(null);
        if (formulaire != null) {
            formulaire.setTitre(titre);
            formulaire.setActif(isactif);
            return formulaireRepository.save(formulaire);
        }
        return null;
    }

    //modifier une question
    public Question updateQuestion(Long idQuestion, String intitule, String type, Integer ordre, Boolean isobligatoire) {
        Question question = questionRepository.findById(idQuestion).orElse(null);
        if (question != null) {
            question.setIntitule(intitule);
            question.setType(type);
            question.setOrdre(ordre);
            question.setObligatoire(isobligatoire);
            return questionRepository.save(question);
        }
        return null;
    }

    //modifier un choix
    public Choix updateChoix(Long idChoix, String libelle, Integer ordre) {
        Choix choix = choixRepository.findById(idChoix).orElse(null);
        if (choix != null) {
            choix.setLibelle(libelle);
            choix.setOrdre(ordre);
            return choixRepository.save(choix);
        }
        return null;
    }

    //ACCES LIBRE

    //-----------------------CREATION------------------------------
    //enregistrement des réponses
    public Reponse saveReponse(String valeurTexte, Double valeurNumerique, Long questionId, Long soumissionId, Long choixId) {
        Reponse reponse = new Reponse();
        reponse.setValeurTexte(valeurTexte);
        reponse.setValeurNumerique(valeurNumerique);
        reponse.setQuestion(questionRepository.findById(questionId).orElse(null));
        reponse.setSoumission(soumissionRepository.findById(soumissionId).orElse(null));
        reponse.setChoix(choixRepository.findById(choixId).orElse(null));
        return reponseRepository.save(reponse);
    }

    //enregistrement des soumissions
    public Soumission saveSoumission(Date dateSoumission, Long formulaireId, Long utilisateurId) {
        Soumission soumission = new Soumission();
        soumission.setDateSoumission(dateSoumission);
        soumission.setFormulaire(formulaireRepository.findById(formulaireId).orElse(null));
        soumission.setUtilisateur(utilisateurRepository.findById(utilisateurId).orElse(null));
        return soumissionRepository.save(soumission);
    }

    //-----------------------LECTURE------------------------------
    public List<Reponse> getReponsesByQuestionId(Long questionId) {
        return reponseRepository.findByQuestionIdQuestion(questionId);
    }

    //-----------------------SUPPRESSION------------------------------
    //supprimer une réponse
    public void deleteReponse(Long idReponse) {
        reponseRepository.deleteById(idReponse);
    }
}