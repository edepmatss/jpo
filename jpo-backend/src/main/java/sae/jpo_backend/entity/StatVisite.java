package sae.jpo_backend.entity;

import jakarta.persistence.*;
import sae.jpo_backend.entity.enums.CibleVisite;
import sae.jpo_backend.entity.enums.TypeAppareil;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "stat_visite",
        uniqueConstraints = @UniqueConstraint(columnNames = {"visitor_id", "cible", "id_jpo"})
)
public class StatVisite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_stat")
    private Long idStat;

    @Column(name = "visitor_id", nullable = false, length = 100)
    private String visitorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "cible", nullable = false, length = 30)
    private CibleVisite cible;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_appareil", length = 30)
    private TypeAppareil typeAppareil;

    @Column(name = "date_visite", nullable = false)
    private LocalDateTime dateVisite = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_jpo", nullable = false)
    private Jpo jpo;

    public StatVisite() {
    }

    public Long getIdStat() {
        return idStat;
    }

    public void setIdStat(Long idStat) {
        this.idStat = idStat;
    }

    public String getVisitorId() {
        return visitorId;
    }

    public void setVisitorId(String visitorId) {
        this.visitorId = visitorId;
    }

    public CibleVisite getCible() {
        return cible;
    }

    public void setCible(CibleVisite cible) {
        this.cible = cible;
    }

    public TypeAppareil getTypeAppareil() {
        return typeAppareil;
    }

    public void setTypeAppareil(TypeAppareil typeAppareil) {
        this.typeAppareil = typeAppareil;
    }

    public LocalDateTime getDateVisite() {
        return dateVisite;
    }

    public void setDateVisite(LocalDateTime dateVisite) {
        this.dateVisite = dateVisite;
    }

    public Jpo getJpo() {
        return jpo;
    }

    public void setJpo(Jpo jpo) {
        this.jpo = jpo;
    }
}
