package sae.jpo_backend.entity;

import jakarta.persistence.*;
import sae.jpo_backend.entity.enums.TypeEnseignement;

@Entity
@Table(name = "enseignement")
public class Enseignement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_enseignement")
    private Long idEnseignement;

    @Column(name = "intitule", nullable = false, length = 150)
    private String intitule;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 30)
    private TypeEnseignement type;

    @Column(name = "ordre", nullable = false)
    private Integer ordre = 0;

    @Column(name = "publie", nullable = false)
    private Boolean publie = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_parcours", nullable = false)
    private Parcours parcours;

    public Enseignement() {
    }

    public Long getIdEnseignement() {
        return idEnseignement;
    }

    public void setIdEnseignement(Long idEnseignement) {
        this.idEnseignement = idEnseignement;
    }

    public String getIntitule() {
        return intitule;
    }

    public void setIntitule(String intitule) {
        this.intitule = intitule;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TypeEnseignement getType() {
        return type;
    }

    public void setType(TypeEnseignement type) {
        this.type = type;
    }

    public Integer getOrdre() {
        return ordre;
    }

    public void setOrdre(Integer ordre) {
        this.ordre = ordre;
    }

    public Boolean getPublie() {
        return publie;
    }

    public void setPublie(Boolean publie) {
        this.publie = publie;
    }

    public Parcours getParcours() {
        return parcours;
    }

    public void setParcours(Parcours parcours) {
        this.parcours = parcours;
    }
}
