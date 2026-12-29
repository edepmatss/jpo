import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { apiFetch, getOrCreateVisitorId } from "../services/api";

// compte les visiteurs du site et de la visite 3D (identifiant aléatoire, anonyme)
// le back-end ne compte pas deux fois le même visiteur
export function useSuiviVisite() {
	const { pathname } = useLocation();
	const cible = pathname === "/visite-virtuelle" ? "VISITE_VIRTUELLE" : "SITE";

	useEffect(() => {
		if (import.meta.env.DEV) return; // pas de comptage pendant le développement

		apiFetch("/stats/visite", {
			method: "POST",
			body: JSON.stringify({
				visitorId: getOrCreateVisitorId(),
				cible,
				typeAppareil: window.innerWidth < 768 ? "SMARTPHONE" : "ORDINATEUR",
			}),
		}).catch(() => {}); // si ça échoue, le site continue normalement
	}, [cible]);
}
