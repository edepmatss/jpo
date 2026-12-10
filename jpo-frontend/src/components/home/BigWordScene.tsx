import { useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";

const MOT = "Créez.";
const FIN = ["Trois", "ans,", "mille", "projets."];

/** Étiquettes « autocollants » collées autour du mot */
const AUTOCOLLANTS = [
	{ texte: "Web", classe: "bg-uge-highlight text-uge-indigo", pos: "top-[24%] left-[14%]", rot: -12 },
	{ texte: "3D", classe: "bg-uge-red text-white", pos: "top-[20%] right-[18%]", rot: 9 },
	{ texte: "Vidéo", classe: "bg-uge-indigo text-white", pos: "bottom-[24%] left-[22%]", rot: 7 },
	{ texte: "Design", classe: "bg-white text-uge-ink ring-1 ring-uge-ink/10", pos: "bottom-[20%] right-[12%]", rot: -8 },
];

// Encre (#14122e) → indigo UGE (#2f2a86)
const encreVersIndigo = (t: number) =>
	`rgb(${Math.round(20 + 27 * t)}, ${Math.round(18 + 24 * t)}, ${Math.round(46 + 88 * t)})`;

/**
 * Scène épinglée, en 4 temps au fil du scroll :
 * 1. les lettres tombent une à une et s'empilent ;
 * 2. une vague de couleur les traverse, des autocollants se collent autour ;
 * 3. un cercle indigo grandit depuis le centre et avale tout ;
 * 4. la phrase de fin monte, mot par mot.
 */
export function BigWordScene() {
	const ref = useRef<HTMLElement>(null);
	const reduit = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
	// Ressort : la scène suit le scroll avec un léger retard, au lieu de réagir sèchement
	const p = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.6 });

	// Le libellé n'apparaît qu'une fois les lettres posées
	const libelleOpacite = useTransform(p, [0.3, 0.36, 0.68, 0.76], [0, 1, 1, 0]);
	const libelleY = useTransform(p, [0.3, 0.36], [14, 0]);

	const motEchelle = useTransform(p, [0.62, 0.82], [1, 2.6]);
	const motOpacite = useTransform(p, [0.68, 0.8], [1, 0]);
	const cercle = useTransform(p, [0.62, 0.8], ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"]);
	const autoEchelle = useTransform(p, [0.62, 0.74], [1, 0]);

	if (reduit) {
		return (
			<section aria-label="Créez. Trois ans, mille projets." className="grid min-h-[60svh] place-items-center bg-uge-indigo px-6 py-24 text-center text-white">
				<p className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.95] font-extrabold tracking-[-0.05em]">
					Trois ans,
					<br />
					<span className="text-uge-highlight">mille projets.</span>
				</p>
			</section>
		);
	}

	return (
		<section ref={ref} aria-label="Créez. Trois ans, mille projets." className="relative h-[420svh]">
			<div className="sticky top-0 h-svh overflow-hidden bg-white">
				{/* Petit libellé */}
				<motion.p
					className="absolute top-[14%] left-1/2 -translate-x-1/2 text-xs font-semibold tracking-[0.18em] whitespace-nowrap text-uge-red uppercase"
					style={{ opacity: libelleOpacite, y: libelleY }}
				>
					Le numérique, ici, on le fabrique
				</motion.p>

				{/* Le mot, lettre par lettre */}
				<motion.p
					aria-hidden="true"
					className="absolute inset-0 flex items-center justify-center font-display text-[24vw] leading-none font-extrabold tracking-[-0.07em] md:text-[19vw]"
					style={{ scale: motEchelle, opacity: motOpacite }}
				>
					{MOT.split("").map((lettre, i) => (
						<LettreQuiTombe key={i} lettre={lettre} index={i} total={MOT.length} p={p} />
					))}
				</motion.p>

				{/* Autocollants */}
				{AUTOCOLLANTS.map((a, i) => (
					<Autocollant key={a.texte} {...a} index={i} p={p} sortie={autoEchelle} />
				))}

				{/* Cercle indigo qui avale l'écran */}
				<motion.div className="absolute inset-0 grid place-items-center bg-uge-indigo px-6 text-center text-white" style={{ clipPath: cercle }}>
					<div>
						<p className="font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.95] font-extrabold tracking-[-0.05em]">
							{FIN.map((mot, i) => (
								<MotQuiMonte key={mot} mot={mot} index={i} p={p} accent={i >= 2} saut={i === 1} />
							))}
						</p>
						<FinSousTitre p={p} />
					</div>
				</motion.div>
			</div>
		</section>
	);
}

function LettreQuiTombe({ lettre, index, total, p }: { lettre: string; index: number; total: number; p: MotionValue<number> }) {
	// Chute : chaque lettre part un peu après la précédente, avec sa propre rotation
	const debut = index * 0.045;
	const rotationDepart = (index % 2 === 0 ? -1 : 1) * (18 + index * 6);
	const y = useTransform(p, [debut, debut + 0.16], ["-110vh", "0vh"]);
	const rotate = useTransform(p, [debut, debut + 0.16], [rotationDepart, 0]);
	// Vague de couleur qui traverse le mot de gauche à droite
	const vague = 0.36 + (index / total) * 0.1;
	const color = useTransform(p, [vague, vague + 0.06], [0, 1], { clamp: true });
	const couleur = useTransform(color, encreVersIndigo);

	return (
		<motion.span className="inline-block will-change-transform" style={{ y, rotate, color: couleur }}>
			{lettre}
		</motion.span>
	);
}

function Autocollant({
	texte,
	classe,
	pos,
	rot,
	index,
	p,
	sortie,
}: {
	texte: string;
	classe: string;
	pos: string;
	rot: number;
	index: number;
	p: MotionValue<number>;
	sortie: MotionValue<number>;
}) {
	const debut = 0.42 + index * 0.04;
	const entree = useTransform(p, [debut, debut + 0.05], [0, 1], { clamp: true });
	// Effet « on colle » : grossit un peu trop puis se pose
	const echelleEntree = useTransform(entree, [0, 0.7, 1], [2.2, 0.92, 1]);
	const echelle = useTransform([echelleEntree, sortie, entree], ([e, s, o]: number[]) => (o === 0 ? 0 : e * s));
	const rotate = useTransform(entree, [0, 1], [rot * 3, rot]);

	return (
		<motion.span
			aria-hidden="true"
			className={`absolute ${pos} z-10 rounded-full px-5 py-2.5 font-display text-lg font-bold shadow-lg shadow-uge-ink/10 md:text-2xl ${classe}`}
			style={{ scale: echelle, rotate, opacity: entree }}
		>
			{texte}
		</motion.span>
	);
}

function MotQuiMonte({ mot, index, p, accent, saut }: { mot: string; index: number; p: MotionValue<number>; accent: boolean; saut: boolean }) {
	const debut = 0.78 + index * 0.035;
	const y = useTransform(p, [debut, debut + 0.08], ["110%", "0%"]);
	return (
		<>
			<span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
				<motion.span className={`inline-block ${accent ? "text-uge-highlight" : ""}`} style={{ y }}>
					{mot}&nbsp;
				</motion.span>
			</span>
			{saut && <br />}
		</>
	);
}

function FinSousTitre({ p }: { p: MotionValue<number> }) {
	const opacity = useTransform(p, [0.9, 0.96], [0, 1]);
	const y = useTransform(p, [0.9, 0.96], [20, 0]);
	return (
		<motion.p className="mt-6 text-base text-white/75" style={{ opacity, y }}>
			Venez les découvrir le samedi 30 janvier 2027.
		</motion.p>
	);
}
