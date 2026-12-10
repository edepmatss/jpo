import { useRef } from "react";
import { Link } from "react-router-dom";
import { m as motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";

const COLONNES = [
	{
		titre: "Découvrir",
		liens: [
			{ to: "/formation", label: "La formation MMI" },
			{ to: "/programme", label: "Programme de la JPO" },
			{ to: "/visite-virtuelle", label: "Visite virtuelle 3D" },
		],
	},
	{
		titre: "Pratique",
		liens: [
			{ to: "/infos", label: "Infos pratiques" },
			{ to: "/inscription", label: "Inscription" },
			{ to: "/avis", label: "QCM & Avis" },
			{ to: "/connexion", label: "Mon espace" },
		],
	},
];

const BANDEAU = ["Samedi 30 janvier 2027", "9h – 17h", "IUT de Meaux", "Entrée libre sur inscription"];
const SIGNATURE = "MMI MEAUX";
const EASE = [0.22, 1, 0.36, 1] as const;

const apparition = {
	cache: { opacity: 0, y: 30 },
	visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.1, ease: EASE } }),
};

export default function Footer() {
	const ref = useRef<HTMLElement>(null);
	const reduit = useReducedMotion();
	// 0 quand le haut du footer entre dans l'écran, 1 quand on est tout en bas
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
	const contenuY = useTransform(scrollYProgress, [0, 1], [-120, 0]);
	const annee = new Date().getFullYear();

	return (
		<footer ref={ref} className="relative overflow-hidden bg-uge-ink text-white">
			{/* Bandeau défilant */}
			<div aria-hidden="true" className="relative z-10 overflow-hidden border-b border-white/10 bg-uge-ink py-4">
				<motion.div
					className="flex w-max text-sm whitespace-nowrap text-white/55"
					animate={reduit ? undefined : { x: ["0%", "-50%"] }}
					transition={{ duration: 28, ease: "linear", repeat: Infinity }}
				>
					{[0, 1].map((copie) => (
						<div key={copie} className="flex">
							{[...BANDEAU, ...BANDEAU].map((texte, i) => (
								<span key={i} className="flex items-center gap-10 pr-10">
									{texte}
									<span className="h-1.5 w-1.5 rounded-full bg-uge-red" />
								</span>
							))}
						</div>
					))}
				</motion.div>
			</div>

			{/* Le contenu « remonte » pendant que la page arrive en bas */}
			<motion.div style={reduit ? undefined : { y: contenuY }}>
				<motion.div
					className="mx-auto max-w-7xl px-6 pt-16 lg:px-9 lg:pt-20"
					initial="cache"
					whileInView="visible"
					viewport={{ once: true, margin: "0px 0px -10% 0px" }}
				>
					<div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
						<motion.div custom={0} variants={apparition}>
							<p className="font-display text-2xl leading-[0.95] font-extrabold tracking-[-0.03em]">
								JPO
								<br />
								MMI
								<br />
								MEAUX
							</p>
							<p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
								Journée portes ouvertes du BUT Métiers du Multimédia et de l&apos;Internet, le
								samedi 30 janvier 2027 à l&apos;IUT de Meaux.
							</p>
							<Link
								to="/inscription"
								className="group mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-uge-indigo transition-transform hover:scale-[1.04] active:scale-[0.98]"
							>
								S&apos;inscrire
								{/* La flèche sort en diagonale et une autre revient */}
								<span className="relative h-4 w-4 overflow-hidden">
									<ArrowUpRight className="absolute inset-0 h-4 w-4 transition-transform duration-300 group-hover:translate-x-4 group-hover:-translate-y-4" />
									<ArrowUpRight className="absolute inset-0 h-4 w-4 -translate-x-4 translate-y-4 transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0" />
								</span>
							</Link>
						</motion.div>

						{COLONNES.map((col, c) => (
							<motion.nav key={col.titre} aria-label={col.titre} custom={c + 1} variants={apparition}>
								<p className="text-xs font-semibold tracking-[0.18em] text-white/40 uppercase">{col.titre}</p>
								<ul className="mt-5 space-y-3">
									{col.liens.map((lien) => (
										<li key={lien.to}>
											<Link
												to={lien.to}
												className="group inline-flex items-center gap-2 text-white/75 transition-colors duration-300 hover:text-white"
											>
												<ArrowRight className="h-3.5 w-0 -translate-x-2 text-uge-highlight opacity-0 transition-all duration-300 group-hover:w-3.5 group-hover:translate-x-0 group-hover:opacity-100" />
												<span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
													{lien.label}
												</span>
											</Link>
										</li>
									))}
								</ul>
							</motion.nav>
						))}
					</div>

					<motion.div
						custom={3}
						variants={apparition}
						className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 text-sm text-white/50"
					>
						<p>
							© {annee} SAÉ 5.01 · Département MMI · IUT de Meaux,{" "}
							<a
								href="https://www.univ-gustave-eiffel.fr/"
								target="_blank"
								rel="noreferrer"
								className="underline-offset-4 hover:text-white hover:underline"
							>
								Université Gustave Eiffel
							</a>
						</p>
						<button
							type="button"
							onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
							className="group inline-flex items-center gap-2 transition-colors hover:text-white"
						>
							Retour en haut
							<span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full ring-1 ring-white/20 transition-colors duration-300 group-hover:bg-white group-hover:text-uge-ink">
								<ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-8" />
								<ArrowUp className="absolute h-4 w-4 translate-y-8 transition-transform duration-300 group-hover:translate-y-0" />
							</span>
						</button>
					</motion.div>
				</motion.div>

				{/* Signature géante : chaque lettre monte au fil du scroll */}
				<p aria-hidden="true" className="flex justify-center overflow-hidden px-4 select-none">
					{SIGNATURE.split("").map((lettre, i) => (
						<Lettre key={i} lettre={lettre} index={i} total={SIGNATURE.length} progression={scrollYProgress} reduit={!!reduit} />
					))}
				</p>
			</motion.div>
		</footer>
	);
}

function Lettre({
	lettre,
	index,
	total,
	progression,
	reduit,
}: {
	lettre: string;
	index: number;
	total: number;
	progression: MotionValue<number>;
	reduit: boolean;
}) {
	// Les lettres des bords montent d'abord, celles du milieu un peu après
	const ecart = Math.abs(index - (total - 1) / 2) / total;
	const debut = 0.35 + (0.5 - ecart) * 0.35;
	const y = useTransform(progression, [debut, debut + 0.45], ["100%", "12%"]);
	const opacite = useTransform(progression, [debut, debut + 0.3], [0, 1]);

	return (
		<motion.span
			className="inline-block font-display text-[15.5vw] leading-[0.8] font-extrabold tracking-[-0.06em] whitespace-pre text-white/[0.07]"
			style={reduit ? { y: "12%" } : { y, opacity: opacite }}
		>
			{lettre}
		</motion.span>
	);
}
