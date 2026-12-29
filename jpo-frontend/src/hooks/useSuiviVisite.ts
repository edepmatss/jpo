import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { apiFetch, getOrCreateVisitorId } from "../services/api";

export function useSuiviVisite() {
	const { pathname } = useLocation();
	const cible = pathname === "/visite-virtuelle" ? "VISITE_VIRTUELLE" : "SITE";

	useEffect(() => {
		if (import.meta.env.DEV) return;

		apiFetch("/stats/visite", {
			method: "POST",
			body: JSON.stringify({
				visitorId: getOrCreateVisitorId(),
				cible,
				typeAppareil: window.innerWidth < 768 ? "SMARTPHONE" : "ORDINATEUR",
			}),
		}).catch(() => {});
	}, [cible]);
}
