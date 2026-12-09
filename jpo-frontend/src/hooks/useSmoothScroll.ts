import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";

/**
 * Défilement doux à la molette (Lenis), désactivé si l'utilisateur
 * a demandé à réduire les animations. Remonte en haut à chaque changement de page.
 */
export function useSmoothScroll() {
	const { pathname } = useLocation();

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
		let frame = requestAnimationFrame(function boucle(temps) {
			lenis.raf(temps);
			frame = requestAnimationFrame(boucle);
		});

		return () => {
			cancelAnimationFrame(frame);
			lenis.destroy();
		};
	}, []);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [pathname]);
}
