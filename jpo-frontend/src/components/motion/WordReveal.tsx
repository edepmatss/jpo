import { useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

type WordRevealProps = {
	text: string;
	className?: string;
	/** Mots à mettre en couleur d'accent */
	accents?: string[];
};

/**
 * Texte révélé mot à mot au rythme du scroll.
 * Les mots pas encore révélés restent à une opacité qui garde un contraste
 * d'au moins 3:1 (seuil WCAG du grand texte) : 0,5 pour l'encre, 0,7 pour le rouge.
 */
export function WordReveal({ text, className, accents = [] }: WordRevealProps) {
	const ref = useRef<HTMLParagraphElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
	const mots = text.split(" ");

	return (
		<p ref={ref} className={className}>
			{mots.map((mot, i) => {
				const debut = i / mots.length;
				const fin = debut + 1 / mots.length;
				const accent = accents.includes(mot.replace(/[.,!?]/g, ""));
				return (
					<Mot
						key={`${mot}-${i}`}
						progression={scrollYProgress}
						plage={[debut, fin]}
						statique={!!reduit}
						className={accent ? "text-uge-red" : undefined}
						minimum={accent ? 0.7 : 0.5}
					>
						{mot}
					</Mot>
				);
			})}
		</p>
	);
}

function Mot({
	children,
	progression,
	plage,
	statique,
	className,
	minimum,
}: {
	children: string;
	progression: MotionValue<number>;
	plage: [number, number];
	statique: boolean;
	className?: string;
	minimum: number;
}) {
	const opacite = useTransform(progression, plage, [minimum, 1]);
	return (
		<>
			<motion.span className={className} style={{ opacity: statique ? 1 : opacite }}>
				{children}
			</motion.span>{" "}
		</>
	);
}
