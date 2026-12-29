import { Outlet } from "react-router-dom";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import { useSmoothScroll } from "../hooks/useSmoothScroll";
import { useSuiviVisite } from "../hooks/useSuiviVisite";

export function PublicLayout() {
	useSmoothScroll();
	useSuiviVisite();

	return (
		<LazyMotion features={domAnimation} strict>
		<MotionConfig reducedMotion="user">
			<div className="flex min-h-screen flex-col">
				<NavBar />

				{/* Chaque page gère sa propre largeur (l'accueil est en pleine largeur) */}
				<main className="flex-1">
					<Outlet />
				</main>

				<Footer />
			</div>
		</MotionConfig>
		</LazyMotion>
	);
}
