package sae.jpo_backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import sae.jpo_backend.entity.Choix;
import sae.jpo_backend.entity.Formulaire;
import sae.jpo_backend.entity.Question;
import sae.jpo_backend.entity.Soumission;
import sae.jpo_backend.repository.ChoixRepository;
import sae.jpo_backend.repository.FormulaireRepository;
import sae.jpo_backend.repository.QuestionRepository;
import sae.jpo_backend.repository.SoumissionRepository;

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

    //CRUD questionnaire
    //CREATION
    public Formulaire saveFormulaire(String titre, Boolean isactif, Long jpoIdJpo) {
        //creation du formulaire
        Formulaire form = new Formulaire();
        form.setTitre(titre);
        form.setActif(isactif);
        form.setJpoId(jpoIdJpo);
        //définir la date d'aujourd'hui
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
        choix.setIntitule(libelle);
        choix.setOrdre(ordre);
        //recupération et ajout de la question correspondante
        choix.setQuestion(questionRepository.findById(questionId).orElse(null));

        return choixRepository.save(choix);
    }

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

    //SUPPRESSION
    //supprimer un formulaire et toutes ses questions, choix, soumissions et réponses associées
    public void deleteFormulaire(Long idFormulaire) {
        soumissionRepository.deleteAll(soumissionRepository.findByFormulaireIdFormulaireOrderByDateSoumissionDesc(idFormulaire));
        reponseRepository.deleteAll(reponseRepository.findByFormulaireIdFormulaire(idFormulaire));
        choixRepository.deleteAll(choixRepository.findByFormulaireIdFormulaire(idFormulaire));
        questionRepository.deleteAll(questionRepository.findByFormulaireIdFormulaireOrderByOrdreAsc(idFormulaire));
        formulaireRepository.deleteById(idFormulaire);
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

    public Soumission getSoumissionByFormulaireAndUtilisateur(Long idFormulaire, Long idUtilisateur) {
        return soumissionRepository.findByFormulaireIdFormulaireAndUtilisateurIdUtilisateur(idFormulaire, idUtilisateur)
                .orElse(null);
    }
}