package sae.jpo_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "choix")
public class Choix {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_choix")
    private Long idChoix;

    @Column(name = "libelle", nullable = false, length = 255)
    private String libelle;

    @Column(name = "ordre", nullable = false)
    private Integer ordre = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_question", nullable = false)
    private Question question;

    public Choix() {
    }

    public Long getIdChoix() {
        return idChoix;
    }

    public void setIdChoix(Long idChoix) {
        this.idChoix = idChoix;
    }

    public String getLibelle() {
        return libelle;
    }

    public void setLibelle(String libelle) {
        this.libelle = libelle;
    }

    public Integer getOrdre() {
        return ordre;
    }

    public void setOrdre(Integer ordre) {
        this.ordre = ordre;
    }

    public Question getQuestion() {
        return question;
    }

    public void setQuestion(Question question) {
        this.question = question;
    }
}
