package sae.jpo_backend.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "reponse")
public class Reponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_reponse")
    private Long idReponse;

    @Column(name = "valeur_texte", columnDefinition = "TEXT")
    private String valeurTexte;

    @Column(name = "valeur_numerique", precision = 5, scale = 2)
    private BigDecimal valeurNumerique;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_choix")
    private Choix choix;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_question", nullable = false)
    private Question question;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_soumission", nullable = false)
    private Soumission soumission;

    public Reponse() {
    }

    public Long getIdReponse() {
        return idReponse;
    }

    public void setIdReponse(Long idReponse) {
        this.idReponse = idReponse;
    }

    public String getValeurTexte() {
        return valeurTexte;
    }

    public void setValeurTexte(String valeurTexte) {
        this.valeurTexte = valeurTexte;
    }

    public BigDecimal getValeurNumerique() {
        return valeurNumerique;
    }

    public void setValeurNumerique(BigDecimal valeurNumerique) {
        this.valeurNumerique = valeurNumerique;
    }

    public Choix getChoix() {
        return choix;
    }

    public void setChoix(Choix choix) {
        this.choix = choix;
    }

    public Question getQuestion() {
        return question;
    }

    public void setQuestion(Question question) {
        this.question = question;
    }

    public Soumission getSoumission() {
        return soumission;
    }

    public void setSoumission(Soumission soumission) {
        this.soumission = soumission;
    }
}
