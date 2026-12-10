import { useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "../motion/Reveal";
import { SplitTitle } from "../motion/SplitTitle";
import { Visual } from "./Visual";

/** Grille bento : la colonne de droite défile un peu plus vite que la gauche. */
export function LocauxSection() {
	const ref = useRef<HTMLDivElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
	const decalage = useTransform(scrollYProgress, [0, 1], [60, -60]);

	return (
		<section className="mx-auto max-w-7xl px-6 pb-24 lg:px-9 lg:pb-32">
			<SplitTitle eyebrow="Sur place" text="Nos locaux et équipements" className="font-display text-4xl font-bold tracking-[-0.03em] md:text-6xl" />

			<div ref={ref} className="mt-12 grid gap-4 md:grid-cols-[1.4fr_1fr]">
				<Reveal>
					<Visual label="Salle de jeux vidéo, réalité virtuelle" className="aspect-[4/3] h-full md:aspect-auto md:min-h-[480px]" />
				</Reveal>
				<motion.div className="grid grid-cols-2 gap-4" style={{ y: reduit ? 0 : decalage }}>
					<Reveal delay={0.05}>
						<Visual label="Salle de motion design" tone="dark" className="aspect-square" />
					</Reveal>
					<Reveal delay={0.12}>
						<Visual label="Studio son" tone="red" className="aspect-square" />
					</Reveal>
					<Reveal delay={0.19}>
						<Visual label="Salles informatiques" tone="red" className="aspect-square" />
					</Reveal>
					<Reveal delay={0.26}>
						<Visual label="Studio photo" className="aspect-square" />
					</Reveal>
				</motion.div>
			</div>
		</section>
	);
}
