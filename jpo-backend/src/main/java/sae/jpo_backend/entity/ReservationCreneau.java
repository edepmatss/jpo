package sae.jpo_backend.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "reservation_creneau")
public class ReservationCreneau {

    @EmbeddedId
    private ReservationCreneauId id = new ReservationCreneauId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("idUtilisateur")
    @JoinColumn(name = "id_utilisateur")
    private Utilisateur utilisateur;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("idCreneau")
    @JoinColumn(name = "id_creneau")
    private CreneauEvenement creneau;

    @Column(name = "date_reservation", nullable = false)
    private LocalDateTime dateReservation = LocalDateTime.now();

    public ReservationCreneau() {
    }

    public ReservationCreneauId getId() {
        return id;
    }

    public void setId(ReservationCreneauId id) {
        this.id = id;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public CreneauEvenement getCreneau() {
        return creneau;
    }

    public void setCreneau(CreneauEvenement creneau) {
        this.creneau = creneau;
    }

    public LocalDateTime getDateReservation() {
        return dateReservation;
    }

    public void setDateReservation(LocalDateTime dateReservation) {
        this.dateReservation = dateReservation;
    }
}
