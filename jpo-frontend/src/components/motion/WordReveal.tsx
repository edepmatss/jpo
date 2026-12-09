import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

type WordRevealProps = {
	text: string;
	className?: string;
	/** Mots à mettre en couleur d'accent */
	accents?: string[];
};

/**
 * Texte révélé mot à mot au rythme du scroll.
 * Opacité minimale de 0,2 pour que le texte reste lisible même avant le passage.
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
}: {
	children: string;
	progression: MotionValue<number>;
	plage: [number, number];
	statique: boolean;
	className?: string;
}) {
	const opacite = useTransform(progression, plage, [0.2, 1]);
	return (
		<>
			<motion.span className={className} style={{ opacity: statique ? 1 : opacite }}>
				{children}
			</motion.span>{" "}
		</>
	);
}
