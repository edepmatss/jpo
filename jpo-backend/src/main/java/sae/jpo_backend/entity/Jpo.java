package sae.jpo_backend.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "jpo")
public class Jpo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_jpo")
    private Long idJpo;

    @Column(name = "titre", nullable = false, length = 150)
    private String titre;

    @Column(name = "date_jpo", nullable = false)
    private LocalDate dateJpo;

    @Column(name = "heure_debut", nullable = false)
    private LocalTime heureDebut;

    @Column(name = "heure_fin", nullable = false)
    private LocalTime heureFin;

    @Column(name = "lieu", length = 150)
    private String lieu;

    @Column(name = "adresse", length = 255)
    private String adresse;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    public Jpo() {
    }

    public Long getIdJpo() {
        return idJpo;
    }

    public void setIdJpo(Long idJpo) {
        this.idJpo = idJpo;
    }

    public String getTitre() {
        return titre;
    }

    public void setTitre(String titre) {
        this.titre = titre;
    }

    public LocalDate getDateJpo() {
        return dateJpo;
    }

    public void setDateJpo(LocalDate dateJpo) {
        this.dateJpo = dateJpo;
    }

    public LocalTime getHeureDebut() {
        return heureDebut;
    }

    public void setHeureDebut(LocalTime heureDebut) {
        this.heureDebut = heureDebut;
    }

    public LocalTime getHeureFin() {
        return heureFin;
    }

    public void setHeureFin(LocalTime heureFin) {
        this.heureFin = heureFin;
    }

    public String getLieu() {
        return lieu;
    }

    public void setLieu(String lieu) {
        this.lieu = lieu;
    }

    public String getAdresse() {
        return adresse;
    }

    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
