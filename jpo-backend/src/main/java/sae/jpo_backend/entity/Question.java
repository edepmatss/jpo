package sae.jpo_backend.entity;

import jakarta.persistence.*;
import sae.jpo_backend.entity.enums.TypeQuestion;

@Entity
@Table(name = "question")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_question")
    private Long idQuestion;

    @Column(name = "intitule", nullable = false, columnDefinition = "TEXT")
    private String intitule;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 30)
    private TypeQuestion type;

    @Column(name = "ordre", nullable = false)
    private Integer ordre = 0;

    @Column(name = "obligatoire", nullable = false)
    private Boolean obligatoire = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_formulaire", nullable = false)
    private Formulaire formulaire;

    public Question() {
    }

    public Long getIdQuestion() {
        return idQuestion;
    }

    public void setIdQuestion(Long idQuestion) {
        this.idQuestion = idQuestion;
    }

    public String getIntitule() {
        return intitule;
    }

    public void setIntitule(String intitule) {
        this.intitule = intitule;
    }

    public TypeQuestion getType() {
        return type;
    }

    public void setType(TypeQuestion type) {
        this.type = type;
    }

    public Integer getOrdre() {
        return ordre;
    }

    public void setOrdre(Integer ordre) {
        this.ordre = ordre;
    }

    public Boolean getObligatoire() {
        return obligatoire;
    }

    public void setObligatoire(Boolean obligatoire) {
        this.obligatoire = obligatoire;
    }

    public Formulaire getFormulaire() {
        return formulaire;
    }

    public void setFormulaire(Formulaire formulaire) {
        this.formulaire = formulaire;
    }
}
