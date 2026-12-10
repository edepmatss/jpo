package sae.jpo_backend.dto.formulaire;

import sae.jpo_backend.entity.Choix;

public record ChoixResponse(
        Long idChoix,
        String libelle,
        Integer ordre
) {
    public static ChoixResponse fromEntity(Choix c) {
        return new ChoixResponse(c.getIdChoix(), c.getLibelle(), c.getOrdre());
    }
}