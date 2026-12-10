package sae.jpo_backend.dto.stats;

import sae.jpo_backend.entity.enums.TypeEvenement;

import java.time.LocalTime;
import java.util.List;
import java.util.Map;

public record DashboardStatsResponse(
        Long idJpo,
        String titreJpo,
        FrequentationStats frequentation,
        VisitesStats visites,
        List<ComparaisonInteret> comparaisonCentresInteret,
        List<CreneauRemplissage> remplissageCreneaux,
        List<EvenementNoteStats> notesEvenements,
        long totalSoumissionsFormulaire
) {
    public record FrequentationStats(
            long totalInscrits,
            long totalPresents,
            long totalAbsents,
            double tauxPresencePourcent
    ) {
    }

    public record VisitesStats(
            long visiteursUniquesSite,
            long visiteursUniquesVisiteVirtuelle,
            Map<String, Long> appareilsSite,
            Map<String, Long> appareilsVisiteVirtuelle
    ) {
    }

    public record ComparaisonInteret(
            String libelle,
            long avantJpo,
            long apresJpo
    ) {
    }

    public record CreneauRemplissage(
            Long idCreneau,
            Long idEvenement,
            String titreEvenement,
            TypeEvenement typeEvenement,
            LocalTime heureDebut,
            LocalTime heureFin,
            Integer capaciteMax,
            long placesPrises,
            Double tauxRemplissagePourcent
    ) {
    }

    public record EvenementNoteStats(
            Long idEvenement,
            String titreEvenement,
            Double noteMoyenne,
            int nombreCommentaires
    ) {
    }
}