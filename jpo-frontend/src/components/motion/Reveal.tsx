import type { ReactNode } from "react";
import { m as motion } from "framer-motion";

type RevealProps = {
	children: ReactNode;
	className?: string;
	delay?: number;
	/** Décalage vertical de départ, en px */
	y?: number;
	as?: "div" | "li" | "section" | "article";
};

/** Apparition en fondu + montée quand l'élément entre dans l'écran (une seule fois). */
export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: RevealProps) {
	const Composant = motion[as];
	return (
		<Composant
			className={className}
			initial={{ opacity: 0, y }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "0px 0px -12% 0px" }}
			transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
		>
			{children}
		</Composant>
	);
}
