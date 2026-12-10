package sae.jpo_backend.dto.formulaire;
import java.util.Date;
import sae.jpo_backend.dto.formulaire.ReponseRequest;
import java.util.Map;

public class FormulaireRequest {
    private Long formulaireId;
    private Date date;
    private Map<String, ReponseRequest> reponses;
    
    // Getters and setters
    public Long getFormulaireId() {
        return formulaireId;
    }

    public void setFormulaireId(Long formulaireId) {
        this.formulaireId = formulaireId;
    }

    public Date getDate() {
        return date;
    }

    public void setDate(Date date) {
        this.date = date;
    }

    public Map<String, ReponseRequest> getReponses() {
        return reponses;
    }

    public void setReponses(Map<String, ReponseRequest> reponses) {
        this.reponses = reponses;
    }
}