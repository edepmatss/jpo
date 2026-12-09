package sae.jpo_backend.dto.formulaire;
import java.util.Map;

public class FormulaireRequest {
    private Long formulaireId;
    private Map<String, Object> reponses; // clé : idQuestion, valeur : réponse
    
    // Getters and setters
    public Long getFormulaireId() {
        return formulaireId;
    }

    public void setFormulaireId(Long formulaireId) {
        this.formulaireId = formulaireId;
    }

    public Map<String, Object> getReponses() {
        return reponses;
    }

    public void setReponses(Map<String, Object> reponses) {
        this.reponses = reponses;
    }
}