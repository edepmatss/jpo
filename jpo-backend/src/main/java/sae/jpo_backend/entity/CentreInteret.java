package sae.jpo_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "centre_interet")
public class CentreInteret {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_centre_interet")
    private Long idCentreInteret;

    @Column(name = "libelle", nullable = false, unique = true, length = 100)
    private String libelle;

    public CentreInteret() {
    }

    public CentreInteret(String libelle) {
        this.libelle = libelle;
    }

    public Long getIdCentreInteret() {
        return idCentreInteret;
    }

    public void setIdCentreInteret(Long idCentreInteret) {
        this.idCentreInteret = idCentreInteret;
    }

    public String getLibelle() {
        return libelle;
    }

    public void setLibelle(String libelle) {
        this.libelle = libelle;
    }
}
