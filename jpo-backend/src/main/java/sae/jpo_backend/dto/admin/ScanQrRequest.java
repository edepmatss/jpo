package sae.jpo_backend.dto.admin;

import jakarta.validation.constraints.NotBlank;

public record ScanQrRequest(
        @NotBlank(message = "Le jeton QR Code est obligatoire")
        String qrCodeToken
) {
}
