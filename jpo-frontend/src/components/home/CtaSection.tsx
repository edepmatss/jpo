import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import { Reveal } from "../motion/Reveal";

// Ouverture des portes : samedi 30 janvier 2027 à 9h (heure locale)
const DATE_JPO = new Date(2027, 0, 30, 9, 0);

function tempsRestant() {
	const ms = Math.max(0, DATE_JPO.getTime() - Date.now());
	return {
		jours: Math.floor(ms / 86_400_000),
		heures: Math.floor((ms / 3_600_000) % 24),
		minutes: Math.floor((ms / 60_000) % 60),
	};
}

/** Compte à rebours jusqu'à la JPO, mis à jour chaque minute. */
function useCompteARebours() {
	const [reste, setReste] = useState(tempsRestant);
	useEffect(() => {
		const id = setInterval(() => setReste(tempsRestant()), 60_000);
		return () => clearInterval(id);
	}, []);
	return reste;
}

const INFOS = [
	{ icone: Calendar, texte: "Samedi 30 janvier 2027" },
	{ icone: Clock, texte: "De 9h à 17h" },
	{ icone: MapPin, texte: "IUT de Meaux" },
];

export function CtaSection() {
	const { jours, heures, minutes } = useCompteARebours();

	return (
		<section className="px-3 pb-3">
			<div className="relative overflow-hidden rounded-3xl bg-uge-indigo text-white">
				{/* Grand « JPO » en contour, en fond */}
				<span
					aria-hidden="true"
					className="pointer-events-none absolute -right-6 -bottom-16 font-display text-[16rem] leading-none font-extrabold tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1.5px_rgba(255,255,255,0.12)] md:text-[22rem]"
				>
					JPO
				</span>

				<div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.2fr_1fr] lg:px-9 lg:py-24">
					<div>
						<Reveal>
							<h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.04em] md:text-7xl">
								Prêt à nous
								<br />
								<span className="relative inline-block">
									<span aria-hidden="true" className="absolute -right-[0.1em] -left-[0.12em] bottom-[0.14em] h-[0.34em] bg-uge-red" />
									<span className="relative">rejoindre&nbsp;?</span>
								</span>
							</h2>
						</Reveal>
						<Reveal delay={0.1}>
							<p className="mt-6 max-w-md text-lg leading-relaxed text-white/75">
								Inscrivez-vous pour réserver vos ateliers et recevoir votre QR code
								d&apos;entrée pour le jour J.
							</p>
						</Reveal>
						<Reveal delay={0.2}>
							<div className="mt-8 flex flex-wrap gap-3">
								<Link
									to="/inscription"
									className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-uge-indigo transition-transform hover:scale-[1.03] active:scale-[0.98]"
								>
									S&apos;inscrire à la JPO
									<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
								</Link>
								<Link
									to="/programme"
									className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-semibold transition-colors hover:bg-white/10"
								>
									Voir le programme
								</Link>
							</div>
						</Reveal>
					</div>

					{/* Carte compte à rebours + infos pratiques */}
					<Reveal delay={0.15}>
						<div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/15 backdrop-blur-sm md:p-8">
							<p className="text-xs font-semibold tracking-[0.18em] text-white/60 uppercase">Ouverture des portes dans</p>
							<div className="mt-4 grid grid-cols-3 gap-3">
								{[
									{ valeur: jours, unite: "jours" },
									{ valeur: heures, unite: "heures" },
									{ valeur: minutes, unite: "min" },
								].map((c) => (
									<div key={c.unite} className="rounded-xl bg-white/10 px-3 py-4 text-center">
										<p className="font-display text-4xl font-extrabold tracking-[-0.04em] tabular-nums md:text-5xl">
											{String(c.valeur).padStart(2, "0")}
										</p>
										<p className="mt-1 text-xs text-white/60">{c.unite}</p>
									</div>
								))}
							</div>
							<ul className="mt-6 space-y-3 border-t border-white/15 pt-6">
								{INFOS.map((info) => (
									<li key={info.texte} className="flex items-center gap-3 text-sm text-white/85">
										<info.icone className="h-4 w-4 text-white/60" />
										{info.texte}
									</li>
								))}
							</ul>
						</div>
					</Reveal>
				</div>
			</div>
		</section>
	);
}
