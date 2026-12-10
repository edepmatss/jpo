import { useRef } from "react";
import { Link } from "react-router-dom";
import { m as motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { Visual } from "./Visual";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Une ligne du grand titre qui monte depuis un masque. */
function LigneTitre({ children, delay }: { children: React.ReactNode; delay: number }) {
	return (
		<span className="block overflow-hidden pb-[0.06em]">
			<motion.span
				className="block"
				initial={{ y: "105%" }}
				animate={{ y: 0 }}
				transition={{ duration: 1, delay, ease: EASE }}
			>
				{children}
			</motion.span>
		</span>
	);
}

export function HeroSection() {
	const ref = useRef<HTMLElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

	// Parallaxe : chaque visuel remonte à sa propre vitesse
	const y1 = useTransform(scrollYProgress, [0, 1], [0, -120]);
	const y2 = useTransform(scrollYProgress, [0, 1], [0, -220]);
	const y3 = useTransform(scrollYProgress, [0, 1], [0, -60]);
	const copieY = useTransform(scrollYProgress, [0, 1], [0, 80]);
	const p = (v: typeof y1) => (reduit ? undefined : v);

	return (
		<section ref={ref} className="relative overflow-hidden">
			<div className="mx-auto grid max-w-7xl gap-12 px-6 pt-14 pb-24 lg:grid-cols-[1.05fr_1fr] lg:px-9 lg:pt-20 lg:pb-32">
				<motion.div style={{ y: p(copieY) }}>
					<h1 className="font-display text-[clamp(3.6rem,10vw,8.5rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-uge-ink">
						<LigneTitre delay={0.1}>JPO</LigneTitre>
						<LigneTitre delay={0.2}>
							<span className="relative inline-block">
								<motion.span
									aria-hidden="true"
									className="absolute -right-[0.1em] -left-[0.12em] bottom-[0.12em] h-[0.34em] origin-left bg-uge-highlight"
									initial={{ scaleX: 0 }}
									animate={{ scaleX: 1 }}
									transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
								/>
								<span className="relative">MMI</span>
							</span>
						</LigneTitre>
						<LigneTitre delay={0.3}>MEAUX</LigneTitre>
					</h1>

					<motion.div
						// Pas de fondu d'opacité : ce paragraphe est l'élément LCP,
						// il doit être peint tout de suite (seul le glissement est animé)
						initial={{ y: 20 }}
						animate={{ y: 0 }}
						transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
					>
						<p className="mt-8 max-w-md text-lg leading-relaxed text-uge-ink/75">
							Découvrez la formation Métiers du Multimédia et de l&apos;Internet,
							telle qu&apos;elle est enseignée à l&apos;IUT de Meaux.
						</p>

						<ul className="mt-6 flex flex-wrap gap-2 text-sm text-uge-ink/80">
							<li className="inline-flex items-center gap-2 rounded-full border border-uge-ink/12 px-3.5 py-1.5">
								<Calendar className="h-4 w-4 text-uge-indigo" />
								Samedi 30 janvier 2027 · 9h – 17h
							</li>
							<li className="inline-flex items-center gap-2 rounded-full border border-uge-ink/12 px-3.5 py-1.5">
								<MapPin className="h-4 w-4 text-uge-indigo" />
								IUT de Meaux
							</li>
						</ul>

						<div className="mt-8 flex flex-wrap gap-3">
							<Link
								to="/inscription"
								className="group inline-flex items-center gap-2 rounded-full bg-uge-indigo px-6 py-3 font-semibold text-white transition-colors hover:bg-uge-indigo-dark"
							>
								Préparer ma visite
								<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
							</Link>
							<Link
								to="/programme"
								className="inline-flex items-center gap-2 rounded-full border border-uge-ink/15 px-6 py-3 font-semibold text-uge-ink transition-colors hover:border-uge-indigo hover:text-uge-indigo"
							>
								Programme de la JPO
							</Link>
						</div>
					</motion.div>
				</motion.div>

				{/* Collage de visuels */}
				<div className="relative h-[420px] sm:h-[520px] lg:h-auto">
					<motion.div
						className="absolute top-0 left-0 w-[58%]"
						style={{ y: p(y1) }}
						initial={{ opacity: 0, x: -30, rotate: -6 }}
						animate={{ opacity: 1, x: 0, rotate: -3 }}
						transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
					>
						<Visual label="Atelier en salle informatique" className="aspect-[4/3] shadow-2xl shadow-uge-indigo/20" />
					</motion.div>
					<motion.div
						className="absolute top-[8%] right-0 w-[46%]"
						style={{ y: p(y2) }}
						initial={{ opacity: 0, y: 40, rotate: 8 }}
						animate={{ opacity: 1, y: 0, rotate: 4 }}
						transition={{ duration: 1.1, delay: 0.5, ease: EASE }}
					>
						<Visual label="Studio audiovisuel" tone="red" className="aspect-[3/4] shadow-2xl shadow-uge-indigo/20" />
					</motion.div>
					<motion.div
						className="absolute bottom-0 left-[18%] w-[56%]"
						style={{ y: p(y3) }}
						initial={{ opacity: 0, y: 60, rotate: 0 }}
						animate={{ opacity: 1, y: 0, rotate: 2 }}
						transition={{ duration: 1.1, delay: 0.65, ease: EASE }}
					>
						<Visual label="Modélisation 3D" tone="dark" className="aspect-[16/10] shadow-2xl shadow-uge-indigo/25" />
					</motion.div>
				</div>
			</div>
		</section>
	);
}
