// types auth (miroir DTOs back)

export type Role = "PARTICIPANT" | "ADMIN";

// profil user renvoye par le back
export interface UserProfile {
	idUtilisateur: number;
	identifiant: string | null;
	nom: string;
	prenom: string;
	email: string;
	role: Role;
	emailVerifie: boolean;
	statutInscription: string | null;
	qrCodeToken: string | null;
	presence: boolean;
	dateScanPresence: string | null;
	centresInteret: string[];
}

// reponse apres validation 2FA -> token JWT + profil user
export interface AuthResponse {
	token: string;
	utilisateur: UserProfile;
}

export interface MessageResponse {
	message: string;
}

export interface LoginParticipantPayload {
	email: string;
	motDePasse: string;
}

export interface LoginAdminPayload {
	identifiant: string;
	motDePasse: string;
}

export interface Verify2faPayload {
	emailOuIdentifiant: string;
	code: string;
	seRappelerDeMoi: boolean;
}
