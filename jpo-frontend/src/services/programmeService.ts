// appels publics du programme (pas besoin de compte)
import { apiFetch } from "./api";

export interface Jpo {
	dateJpo: string; // "2027-01-30"
	heureDebut: string; // "09:00:00"
	heureFin: string;
	lieu: string | null;
	adresse: string | null;
}

export interface Creneau {
	idCreneau: number;
	heureDebut: string;
	heureFin: string;
}

export interface Evenement {
	idEvenement: number;
	titre: string;
	description: string | null;
	type: "CONFERENCE" | "ATELIER" | "JEU_INTEGRATION";
	intervenant: string | null;
	salleNom: string | null;
	salleEtage: string | null;
	creneaux: Creneau[];
}

export function getJpoCourante() {
	return apiFetch<Jpo>("/jpos/courante");
}

export function getEvenements() {
	return apiFetch<Evenement[]>("/evenements");
}

// "09:00:00" -> "9h" et "10:45:00" -> "10h45"
export function formatHeure(heure: string) {
	const [heures, minutes] = heure.split(":");
	return Number(heures) + "h" + (minutes === "00" ? "" : minutes);
}

// "2027-01-30" -> "samedi 30 janvier 2027"
export function formatDate(date: string) {
	return new Date(date).toLocaleDateString("fr-FR", { dateStyle: "full" });
}
