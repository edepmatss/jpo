package sae.jpo_backend.dto.participant;

import sae.jpo_backend.dto.auth.UserProfileResponse;

import java.util.List;

public record ParticipantSpaceResponse(
        UserProfileResponse profil,
        List<ReservationSummaryResponse> reservations
) {
}
