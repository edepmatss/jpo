package sae.jpo_backend.dto.formulaire;

public record FormulaireParticipantResponse(
        boolean accessible,
        boolean dejaRepondu,
        String message,
        FormulaireDetailResponse formulaire
) {
}