import { useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "../motion/Reveal";
import { SplitTitle } from "../motion/SplitTitle";
import { Visual } from "./Visual";

const DOMAINES = ["Développement", "3D", "Design", "Audiovisuel", "Communication"];

/** Texte à gauche, grande image à droite qui s'ouvre (clip-path) au scroll. */
export function FormationSection() {
	const ref = useRef<HTMLDivElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
	const inset = useTransform(scrollYProgress, [0, 1], [18, 0]);
	const clipPath = useTransform(inset, (i) => `inset(${i}% 0% ${i}% ${i}% round 20px)`);
	const echelle = useTransform(scrollYProgress, [0, 1], [1.3, 1]);

	return (
		<section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-9 lg:py-28">
			<div>
				<SplitTitle
					eyebrow="La formation"
					text={"Une formation créative,\nouverte sur le monde\ndu multimédia"}
					highlight={["créative"]}
					className="font-display text-4xl leading-[1.05] font-bold tracking-[-0.03em] md:text-5xl"
				/>

				<Reveal delay={0.15}>
					<p className="mt-6 max-w-md text-lg leading-relaxed text-uge-ink/70">
						Trois ans de BUT pour apprendre à concevoir et à réaliser des projets
						numériques de A à Z, en équipe et sur de vrais sujets.
					</p>
				</Reveal>

				<ul className="mt-8 flex flex-wrap gap-2">
					{DOMAINES.map((d, i) => (
						<Reveal as="li" key={d} delay={0.25 + i * 0.06} y={14}>
							<span className="inline-block rounded-full bg-uge-indigo-soft px-4 py-2 text-sm font-medium text-uge-indigo">
								{d}
							</span>
						</Reveal>
					))}
				</ul>
			</div>

			<motion.div ref={ref} className="overflow-hidden rounded-[20px]" style={reduit ? undefined : { clipPath }}>
				<motion.div style={{ scale: reduit ? 1 : echelle }}>
					<Visual label="Bâtiment de l'IUT de Meaux" tone="dark" className="aspect-[4/3] !rounded-none lg:aspect-[5/4]" />
				</motion.div>
			</motion.div>
		</section>
	);
}
