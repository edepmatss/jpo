// service auth -> appels API vers le back
import { apiFetch } from "./api";
import type {
	AuthResponse,
	LoginAdminPayload,
	LoginParticipantPayload,
	MessageResponse,
	UserProfile,
	Verify2faPayload,
} from "../types/auth";

export function loginParticipant(
	payload: LoginParticipantPayload,
): Promise<MessageResponse> {
	return apiFetch<MessageResponse>("/auth/login", {
		method: "POST",
		body: JSON.stringify(payload),
	});
}

export function loginAdmin(
	payload: LoginAdminPayload,
): Promise<MessageResponse> {
	return apiFetch<MessageResponse>("/auth/admin/login", {
		method: "POST",
		body: JSON.stringify(payload),
	});
}

export function verify2fa(payload: Verify2faPayload): Promise<AuthResponse> {
	return apiFetch<AuthResponse>("/auth/verify-2fa", {
		method: "POST",
		body: JSON.stringify(payload),
	});
}

// récup profil user connecté (utilise le token dans localStorage)
export function getMe(): Promise<UserProfile> {
	return apiFetch<UserProfile>("/auth/me");
}
