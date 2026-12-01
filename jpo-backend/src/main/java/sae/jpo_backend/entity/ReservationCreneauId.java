package sae.jpo_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class ReservationCreneauId implements Serializable {

    @Column(name = "id_utilisateur")
    private Long idUtilisateur;

    @Column(name = "id_creneau")
    private Long idCreneau;

    public ReservationCreneauId() {
    }

    public ReservationCreneauId(Long idUtilisateur, Long idCreneau) {
        this.idUtilisateur = idUtilisateur;
        this.idCreneau = idCreneau;
    }

    public Long getIdUtilisateur() {
        return idUtilisateur;
    }

    public void setIdUtilisateur(Long idUtilisateur) {
        this.idUtilisateur = idUtilisateur;
    }

    public Long getIdCreneau() {
        return idCreneau;
    }

    public void setIdCreneau(Long idCreneau) {
        this.idCreneau = idCreneau;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ReservationCreneauId that)) return false;
        return Objects.equals(idUtilisateur, that.idUtilisateur) && Objects.equals(idCreneau, that.idCreneau);
    }

    @Override
    public int hashCode() {
        return Objects.hash(idUtilisateur, idCreneau);
    }
}
