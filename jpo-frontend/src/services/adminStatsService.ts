// statistiques du tableau de bord admin (il faut être connecté en ADMIN)
import { apiFetch } from "./api";

export interface CreneauStats {
	idCreneau: number;
	titreEvenement: string;
	heureDebut: string;
	heureFin: string;
	capaciteMax: number | null; // null = places illimitées
	placesPrises: number;
	tauxRemplissagePourcent: number | null;
}

export interface DashboardStats {
	titreJpo: string;
	frequentation: {
		totalInscrits: number;
		totalPresents: number;
		totalAbsents: number;
		tauxPresencePourcent: number;
	};
	visites: {
		visiteursUniquesSite: number;
		visiteursUniquesVisiteVirtuelle: number;
	};
	remplissageCreneaux: CreneauStats[];
	totalSoumissionsFormulaire: number;
}

export function getDashboardStats() {
	return apiFetch<DashboardStats>("/admin/stats/dashboard");
}
