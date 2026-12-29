// page publique /programme : liste des événements de la JPO, avec un filtre par catégorie
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, MapPin, User } from "lucide-react";
import { SplitTitle } from "../components/motion/SplitTitle";
import {
	formatDate,
	formatHeure,
	getEvenements,
	getJpoCourante,
	type Evenement,
	type Jpo,
} from "../services/programmeService";

const FILTRES = [
	{ type: "TOUS", label: "Tout" },
	{ type: "CONFERENCE", label: "Conférences" },
	{ type: "ATELIER", label: "Ateliers" },
	{ type: "JEU_INTEGRATION", label: "Jeux d'intégration" },
];

const NOM_TYPE = {
	CONFERENCE: "Conférence",
	ATELIER: "Atelier",
	JEU_INTEGRATION: "Jeu d'intégration",
};

export function ProgrammePage() {
	const [jpo, setJpo] = useState<Jpo | null>(null);
	const [evenements, setEvenements] = useState<Evenement[]>([]);
	const [chargement, setChargement] = useState(true);
	const [erreur, setErreur] = useState(false);
	const [filtre, setFiltre] = useState("TOUS");

	// au chargement de la page : on récupère la JPO et ses événements
	useEffect(() => {
		getJpoCourante()
			.then(setJpo)
			.catch(() => setJpo(null));

		getEvenements()
			.then(setEvenements)
			.catch(() => setErreur(true))
			.finally(() => setChargement(false));
	}, []);

	const evenementsFiltres = evenements.filter(
		(e) => filtre === "TOUS" || e.type === filtre,
	);

	return (
		<>
			<section className="bg-uge-mist">
				<div className="mx-auto max-w-7xl px-6 py-16 lg:px-9 lg:py-24">
					<SplitTitle
						as="h1"
						eyebrow="Journée portes ouvertes"
						text={"Le programme\nde la journée"}
						highlight={["programme"]}
						className="font-display text-5xl font-bold tracking-[-0.03em] md:text-7xl"
					/>
					{jpo && (
						<ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-uge-ink/75">
							<li className="inline-flex items-center gap-2">
								<CalendarDays className="h-5 w-5 text-uge-indigo" aria-hidden="true" />
								<span className="first-letter:uppercase">{formatDate(jpo.dateJpo)}</span>
							</li>
							<li className="inline-flex items-center gap-2">
								<Clock className="h-5 w-5 text-uge-indigo" aria-hidden="true" />
								{formatHeure(jpo.heureDebut)} – {formatHeure(jpo.heureFin)}
							</li>
							{jpo.lieu && (
								<li className="inline-flex items-center gap-2">
									<MapPin className="h-5 w-5 text-uge-indigo" aria-hidden="true" />
									<Link to="/infos" className="underline-offset-4 hover:underline">
										{jpo.lieu}
									</Link>
								</li>
							)}
						</ul>
					)}
				</div>
			</section>

			<section className="mx-auto max-w-7xl px-6 py-16 lg:px-9 lg:py-20">
				<div className="flex flex-wrap gap-2">
					{FILTRES.map((f) => (
						<button
							key={f.type}
							type="button"
							aria-pressed={filtre === f.type}
							onClick={() => setFiltre(f.type)}
							className={`min-h-11 rounded-full px-5 text-sm font-semibold ${
								filtre === f.type
									? "bg-uge-indigo text-white"
									: "bg-uge-indigo-soft text-uge-indigo hover:bg-uge-highlight"
							}`}
						>
							{f.label}
						</button>
					))}
				</div>

				<div className="mt-10" aria-live="polite">
					{chargement && (
						<p className="text-uge-ink/70">
							Chargement du programme… (jusqu&apos;à une minute si le serveur était en veille)
						</p>
					)}

					{erreur && (
						<p className="font-semibold text-uge-red">
							Le programme n&apos;a pas pu être chargé. Rechargez la page pour réessayer.
						</p>
					)}

					{!chargement && !erreur && evenementsFiltres.length === 0 && (
						<p className="text-uge-ink/70">Aucun événement pour le moment.</p>
					)}

					<ul className="grid gap-5 md:grid-cols-2">
						{evenementsFiltres.map((e) => (
							<CarteEvenement key={e.idEvenement} evenement={e} />
						))}
					</ul>
				</div>

				<div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-uge-ink p-8 text-white lg:p-10">
					<div>
						<h2 className="font-display text-3xl font-bold tracking-[-0.03em]">Une place vous attend</h2>
						<p className="mt-2 text-white/70">
							Les places sont limitées. Inscrivez-vous pour réserver vos créneaux.
						</p>
					</div>
					<Link
						to="/inscription"
						className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-uge-indigo"
					>
						S&apos;inscrire
						<ArrowRight className="h-4 w-4" aria-hidden="true" />
					</Link>
				</div>
			</section>
		</>
	);
}

function CarteEvenement({ evenement }: { evenement: Evenement }) {
	return (
		<li className="rounded-2xl border border-uge-ink/10 p-6 lg:p-8">
			<p className="inline-block rounded-full bg-uge-highlight px-3 py-1 text-xs font-semibold text-uge-indigo-dark">
				{NOM_TYPE[evenement.type]}
			</p>
			<h2 className="mt-5 font-display text-2xl font-bold tracking-[-0.02em]">{evenement.titre}</h2>
			<p className="mt-2 text-uge-ink/70">{evenement.description}</p>

			<p className="mt-5 flex items-center gap-2 text-sm text-uge-ink/75">
				<MapPin className="h-4 w-4 text-uge-indigo" aria-hidden="true" />
				{evenement.salleNom ?? "Salle à confirmer"} {evenement.salleEtage}
			</p>
			{evenement.intervenant && (
				<p className="mt-2 flex items-center gap-2 text-sm text-uge-ink/75">
					<User className="h-4 w-4 text-uge-indigo" aria-hidden="true" />
					{evenement.intervenant}
				</p>
			)}

			<ul className="mt-6 flex flex-wrap gap-2">
				{evenement.creneaux.map((c) => (
					<li key={c.idCreneau} className="rounded-lg bg-uge-mist px-3 py-2 text-sm font-semibold">
						{formatHeure(c.heureDebut)} – {formatHeure(c.heureFin)}
					</li>
				))}
			</ul>
		</li>
	);
}
