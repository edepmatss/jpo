import { apiFetch } from "./api";

export type TypeEvenement =
  | "CONFERENCE"
  | "ATELIER"
  | "JEU_INTEGRATION";

export interface Jpo {
  idJpo: number;
  titre: string;
  dateJpo: string;
  heureDebut: string;
  heureFin: string;
}

export interface Salle {
  idSalle: number;
  nom: string;
  description: string | null;
  etage: string | null;
  active: boolean;
}

export interface Creneau {
  idCreneau: number;
  libelle: string | null;
  heureDebut: string;
  heureFin: string;
  capaciteMax: number | null;
  placesPrises: number;
  placesRestantes: number | null;
  complet: boolean;
  actif: boolean;
}

export interface Evenement {
  idEvenement: number;
  titre: string;
  description: string | null;
  type: TypeEvenement;
  intervenant: string | null;
  publie: boolean;
  idSalle: number | null;
  salleNom: string | null;
  salleEtage: string | null;
  idJpo: number;
  creneaux: Creneau[];
}

export interface EvenementRequest {
  titre: string;
  description: string;
  type: TypeEvenement;
  intervenant: string;
  publie: boolean;
  idSalle: number | null;
  idJpo: number;
}

export interface CreneauRequest {
  libelle: string;
  heureDebut: string;
  heureFin: string;
  capaciteMax: number | null;
  actif: boolean;
}

export interface SalleRequest {
  nom: string;
  description: string;
  etage: string;
  active: boolean;
}

// ================= JPO =================

export const getJpos = () =>
  apiFetch<Jpo[]>("/jpos");

// ================= SALLES =================

export const getSalles = () =>
  apiFetch<Salle[]>("/admin/salles");

export const createSalle = (data: SalleRequest) =>
  apiFetch<Salle>("/admin/salles", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateSalle = (id: number, data: SalleRequest) =>
  apiFetch<Salle>(`/admin/salles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteSalle = (id: number) =>
  apiFetch<void>(`/admin/salles/${id}`, {
    method: "DELETE",
  });

// ================= EVENTS =================

export const getEvenements = (idJpo?: number) =>
  apiFetch<Evenement[]>(
    `/admin/evenements${idJpo ? `?idJpo=${idJpo}` : ""}`
  );

export const createEvenement = (data: EvenementRequest) =>
  apiFetch<Evenement>("/admin/evenements", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateEvenement = (
  id: number,
  data: EvenementRequest
) =>
  apiFetch<Evenement>(`/admin/evenements/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteEvenement = (id: number) =>
  apiFetch<void>(`/admin/evenements/${id}`, {
    method: "DELETE",
  });

export const publierEvenement = (id: number, publie: boolean) =>
  apiFetch<Evenement>(`/admin/evenements/${id}/publier`, {
    method: "PATCH",
    body: JSON.stringify({ publie }),
  });

// ================= CRENEAUX =================

export const createCreneau = (
  idEvenement: number,
  data: CreneauRequest
) =>
  apiFetch<Creneau>(
    `/admin/evenements/${idEvenement}/creneaux`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

export const updateCreneau = (
  id: number,
  data: CreneauRequest
) =>
  apiFetch<Creneau>(`/admin/creneaux/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCreneau = (id: number) =>
  apiFetch<void>(`/admin/creneaux/${id}`, {
    method: "DELETE",
  });