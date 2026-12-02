package sae.jpo_backend.dto.admin;

import sae.jpo_backend.dto.auth.UserProfileResponse;
import sae.jpo_backend.dto.participant.ReservationSummaryResponse;

import java.util.List;

public record ScanQrResponse(
        boolean dejaScanne,
        String message,
        UserProfileResponse participant,
        List<ReservationSummaryResponse> reservations
) {
}
