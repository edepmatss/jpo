import { useRef } from "react";
import { Link } from "react-router-dom";
import { m as motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Reveal } from "../motion/Reveal";
import { SplitTitle } from "../motion/SplitTitle";

const ETAPES = [
	{ heure: "9h30", titre: "Accueil", texte: "Café et remise du plan de visite." },
	{ heure: "10h30", titre: "Présentation de la formation", texte: "Enseignements, parcours, admission." },
	{ heure: "11h30", titre: "Visite des locaux", texte: "Studios, salles XR, salle de jeux vidéo." },
	{ heure: "14h00", titre: "Échanges", texte: "Étudiants et enseignants répondent à vos questions." },
];

/** Frise de la journée : la ligne se remplit au rythme du scroll. */
export function ProgrammeSection() {
	const ref = useRef<HTMLDivElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
	const remplissage = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

	return (
		<section className="mx-auto max-w-7xl px-6 py-20 lg:px-9 lg:py-28">
			<div className="flex flex-wrap items-end justify-between gap-6">
				<SplitTitle eyebrow="Au programme · horaires provisoires" text="Le déroulé de la journée" className="font-display text-4xl font-bold tracking-[-0.03em] md:text-6xl" />
				<Reveal delay={0.1}>
					<Link
						to="/programme"
						className="group inline-flex items-center gap-2 font-semibold text-uge-indigo"
					>
						Tout le programme
						<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
					</Link>
				</Reveal>
			</div>

			<div ref={ref} className="relative mt-14">
				{/* Ligne de progression (horizontale sur grand écran, verticale sur mobile) */}
				<div aria-hidden="true" className="absolute top-0 left-[7px] h-full w-[2px] bg-uge-ink/10 lg:hidden">
					<motion.div className="h-full w-full origin-top bg-uge-red" style={reduit ? undefined : { scaleY: remplissage }} />
				</div>
				<div aria-hidden="true" className="absolute top-[7px] left-0 hidden h-[2px] w-full bg-uge-ink/10 lg:block">
					<motion.div className="h-full w-full origin-left bg-uge-red" style={reduit ? undefined : { scaleX: remplissage }} />
				</div>

				<ol className="grid gap-10 lg:grid-cols-4 lg:gap-6">
					{ETAPES.map((e, i) => (
						<Reveal as="li" key={e.heure} delay={i * 0.1} className="relative pl-10 lg:pt-10 lg:pl-0">
							<span aria-hidden="true" className="absolute top-0 left-0 h-4 w-4 rounded-full border-[3px] border-white bg-uge-indigo ring-2 ring-uge-indigo" />
							<p className="font-display text-4xl font-bold tracking-[-0.03em] text-uge-indigo">{e.heure}</p>
							<h3 className="mt-3 font-semibold">{e.titre}</h3>
							<p className="mt-1 text-sm text-uge-ink/65">{e.texte}</p>
						</Reveal>
					))}
				</ol>
			</div>
		</section>
	);
}
