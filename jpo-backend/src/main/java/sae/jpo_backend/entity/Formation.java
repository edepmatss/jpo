package sae.jpo_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "formation")
public class Formation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_formation")
    private Long idFormation;

    @Column(name = "intitule", nullable = false, length = 150)
    private String intitule;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "objectifs", columnDefinition = "TEXT")
    private String objectifs;

    @Column(name = "competences", columnDefinition = "TEXT")
    private String competences;

    @Column(name = "duree", length = 50)
    private String duree;

    @Column(name = "conditions_admission", columnDefinition = "TEXT")
    private String conditionsAdmission;

    @Column(name = "debouches", columnDefinition = "TEXT")
    private String debouches;

    @Column(name = "poursuite_etudes", columnDefinition = "TEXT")
    private String poursuiteEtudes;

    @Column(name = "publie", nullable = false)
    private Boolean publie = false;

    public Formation() {
    }

    public Long getIdFormation() {
        return idFormation;
    }

    public void setIdFormation(Long idFormation) {
        this.idFormation = idFormation;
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

    public String getObjectifs() {
        return objectifs;
    }

    public void setObjectifs(String objectifs) {
        this.objectifs = objectifs;
    }

    public String getCompetences() {
        return competences;
    }

    public void setCompetences(String competences) {
        this.competences = competences;
    }

    public String getDuree() {
        return duree;
    }

    public void setDuree(String duree) {
        this.duree = duree;
    }

    public String getConditionsAdmission() {
        return conditionsAdmission;
    }

    public void setConditionsAdmission(String conditionsAdmission) {
        this.conditionsAdmission = conditionsAdmission;
    }

    public String getDebouches() {
        return debouches;
    }

    public void setDebouches(String debouches) {
        this.debouches = debouches;
    }

    public String getPoursuiteEtudes() {
        return poursuiteEtudes;
    }

    public void setPoursuiteEtudes(String poursuiteEtudes) {
        this.poursuiteEtudes = poursuiteEtudes;
    }

    public Boolean getPublie() {
        return publie;
    }

    public void setPublie(Boolean publie) {
        this.publie = publie;
    }
}
