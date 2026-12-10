package sae.jpo_backend.dto.formulaire;

public class ReponseRequest {
    private String valeurTexte;
    private Double valeurNumerique;
    private Long choixId;

    // Getters and setters
    public String getValeurTexte() {
        return valeurTexte;
    }

    public void setValeurTexte(String valeurTexte) {
        this.valeurTexte = valeurTexte;
    }

    public Double getValeurNumerique() {
        return valeurNumerique;
    }

    public void setValeurNumerique(Double valeurNumerique) {
        this.valeurNumerique = valeurNumerique;
    }

    public Long getChoixId() {
        return choixId;
    }

    public void setChoixId(Long choixId) {
        this.choixId = choixId;
    }
}