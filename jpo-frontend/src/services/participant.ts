import { apiFetch } from "./api";

// INTERFACES

export interface UserProfile {
  idUtilisateur: number;
  identifiant: string;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  emailVerifie: boolean;
  statutInscription: string;
  qrCodeToken: string;
  presence: boolean;
  dateScanPresence: string | null;
  centresInteret: string[];
}

export interface ReservationSummary {
  idCreneau: number;
  idEvenement: number;
  evenementTitre: string;
  typeEvenement: string;
  salleNom: string | null;
  libelleCreneau: string;
  heureDebut: string;
  heureFin: string;
  dateReservation: string;
}

export interface ParticipantSpace {
  profil: UserProfile;
  reservations: ReservationSummary[];
}

export interface ProfilPayload {
  nom: string;
  prenom: string;
  centreInteretIds: number[];
}

export interface PasswordPayload {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

// ESPACE PARTICIPANT

export const getMe = (): Promise<ParticipantSpace> =>
  apiFetch<ParticipantSpace>("/participant/me");

export const updateMe = (data: ProfilPayload): Promise<UserProfile> =>
  apiFetch<UserProfile>("/participant/me", {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteMe = (): Promise<{ message: string }> =>
  apiFetch<{ message: string }>("/participant/me", {
    method: "DELETE",
  });

// MDP

export const changePassword = (data: PasswordPayload): Promise<void> =>
  apiFetch<void>("/auth/change-password", {
    method: "PUT",
    body: JSON.stringify(data),
  });

// DECO

export const logout = (): void => {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("token");
  window.location.href = "/login";
};
