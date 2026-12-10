import { useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { SplitTitle } from "../motion/SplitTitle";

const LIGNE_DEV = ["HTML", "CSS", "JavaScript", "PHP", "Symfony", "React", "Java", "Spring Boot", "MySQL", "Docker"];
const LIGNE_CREA = ["Figma", "Photoshop", "Illustrator", "InDesign", "Premiere Pro", "After Effects", "Blender", "Unity"];

/**
 * Outils utilisés en formation : deux rangées qui glissent en sens opposé
 * au rythme du scroll, dans un bloc arrondi détaché du reste de la page.
 */
export function OutilsMarquee() {
	const ref = useRef<HTMLElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
	const versGauche = useTransform(scrollYProgress, [0, 1], ["0%", "-28%"]);
	const versDroite = useTransform(scrollYProgress, [0, 1], ["-28%", "0%"]);

	return (
		<section ref={ref} className="px-3" aria-label="Outils et technologies utilisés">
			<div className="overflow-hidden rounded-3xl bg-uge-mist py-16 text-uge-ink lg:py-24">
				<div className="mx-auto mb-12 flex max-w-7xl flex-wrap items-end justify-between gap-6 px-6 lg:px-9">
					<SplitTitle
						eyebrow="Ce que vous allez manipuler"
						text={"Les outils\ndu métier"}
						className="font-display text-4xl leading-[1] font-bold tracking-[-0.03em] md:text-6xl"
					/>
					<p className="max-w-xs text-sm text-uge-ink/70">
						Liste non exhaustive : les outils évoluent avec les projets et les parcours.
					</p>
				</div>

				<div className="flex flex-col gap-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
					<Rangee outils={LIGNE_DEV} x={reduit ? undefined : versGauche} variante="contour" />
					<Rangee outils={LIGNE_CREA} x={reduit ? undefined : versDroite} variante="plein" />
				</div>
			</div>
		</section>
	);
}

function Rangee({
	outils,
	x,
	variante,
}: {
	outils: string[];
	x?: MotionValue<string>;
	variante: "contour" | "plein";
}) {
	// Liste répétée pour qu'il n'y ait jamais de vide pendant le glissement
	const liste = [...outils, ...outils, ...outils];
	const style =
		variante === "contour"
			? "bg-white text-uge-ink ring-1 ring-uge-ink/8 hover:bg-uge-indigo hover:text-white hover:ring-uge-indigo"
			: "bg-uge-indigo-soft text-uge-indigo hover:bg-uge-indigo hover:text-white";

	return (
		<motion.ul className="flex w-max gap-3" style={{ x }}>
			{liste.map((outil, i) => (
				<li
					key={`${outil}-${i}`}
					aria-hidden={i >= outils.length}
					className={`rounded-full px-6 py-3 font-display text-xl font-semibold whitespace-nowrap transition-colors md:text-2xl ${style}`}
				>
					{outil}
				</li>
			))}
		</motion.ul>
	);
}
