// page publique /infos : accès à l'IUT, déroulement de la visite, FAQ et contact
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
	ArrowUpRight,
	CalendarDays,
	Car,
	ChevronDown,
	Clock,
	MapPin,
	TrainFront,
	type LucideIcon,
} from "lucide-react";
import { SplitTitle } from "../components/motion/SplitTitle";
import {
	formatDate,
	formatHeure,
	getJpoCourante,
	type Jpo,
} from "../services/programmeService";

// valeurs affichées tant que l'API n'a pas répondu (mêmes infos que le reste du site)
const JPO_PAR_DEFAUT: Jpo = {
	dateJpo: "2027-01-30",
	heureDebut: "09:00:00",
	heureFin: "17:00:00",
	lieu: "IUT de Meaux",
	adresse: "17 Rue Jablinot, 77100 Meaux",
};

// position du 17 rue Jablinot (Base Adresse Nationale)
const CARTE =
	"https://www.openstreetmap.org/export/embed.html?bbox=2.8705,48.9512,2.8858,48.9582&layer=mapnik&marker=48.954686,2.878153";

const ITINERAIRE =
	"https://www.google.com/maps/dir/?api=1&destination=17+Rue+Jablinot+77100+Meaux";

const ETAPES = [
	{
		titre: "Je m'inscris",
		texte: "Je crée mon compte en ligne. Mon QR Code d'entrée apparaît dans mon espace participant.",
	},
	{
		titre: "Je réserve mes créneaux",
		texte: "Je choisis mes ateliers et conférences, dans la limite des places disponibles.",
	},
	{
		titre: "J'arrive à l'IUT",
		texte: "Je présente mon QR Code à l'accueil, sur mon téléphone ou imprimé.",
	},
	{
		titre: "Je visite et j'échange",
		texte: "Je découvre les salles et les projets, et je pose mes questions aux étudiants et aux enseignants.",
	},
	{
		titre: "Je donne mon avis",
		texte: "Après la visite, je réponds au questionnaire de satisfaction depuis le site.",
	},
];

const FAQ = [
	{
		question: "L'entrée est-elle gratuite ?",
		reponse: "Oui. L'entrée est libre, sur inscription.",
	},
	{
		question: "Pourquoi faut-il s'inscrire ?",
		reponse: "L'inscription vous donne votre QR Code d'entrée et vous permet de réserver des créneaux d'ateliers et de conférences.",
	},
	{
		question: "Où retrouver mon QR Code ?",
		reponse: "Dans votre espace participant, une fois connecté avec votre adresse e-mail et votre mot de passe.",
	},
	{
		question: "Comment réserver un atelier ?",
		reponse: "Consultez le programme, puis réservez depuis votre espace participant. Le nombre de places est limité.",
	},
	{
		question: "Je ne peux pas venir, puis-je quand même découvrir l'IUT ?",
		reponse: "Oui, la page Visite est prévue pour découvrir les locaux en 3D depuis chez vous.",
	},
];

export function InfosPage() {
	const [jpo, setJpo] = useState(JPO_PAR_DEFAUT);

	// on récupère les vraies infos ; si l'API ne répond pas, on garde celles par défaut
	useEffect(() => {
		getJpoCourante()
			.then(setJpo)
			.catch(() => setJpo(JPO_PAR_DEFAUT));
	}, []);

	return (
		<>
			<section className="bg-uge-mist">
				<div className="mx-auto max-w-7xl px-6 py-16 lg:px-9 lg:py-24">
					<SplitTitle
						as="h1"
						eyebrow="Avant de venir"
						text={"Infos\npratiques"}
						highlight={["pratiques"]}
						className="font-display text-5xl font-bold tracking-[-0.03em] md:text-7xl"
					/>
					<dl className="mt-12 grid gap-6 sm:grid-cols-3">
						<Info icone={CalendarDays} titre="Date" valeur={formatDate(jpo.dateJpo)} />
						<Info icone={Clock} titre="Horaires" valeur={`${formatHeure(jpo.heureDebut)} – ${formatHeure(jpo.heureFin)}`} />
						<Info icone={MapPin} titre="Lieu" valeur={jpo.lieu ?? "IUT de Meaux"} />
					</dl>
				</div>
			</section>

			<section aria-labelledby="acces" className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:px-9 lg:py-24">
				<div>
					<h2 id="acces" className="font-display text-4xl font-bold tracking-[-0.03em] md:text-5xl">Accès à l&apos;IUT</h2>
					<address className="mt-6 text-lg not-italic">
						<strong className="font-semibold">{jpo.lieu}</strong>
						<br />
						{jpo.adresse}
					</address>
					<ul className="mt-8 space-y-5 text-uge-ink/75">
						<li className="flex gap-3">
							<TrainFront className="mt-0.5 h-5 w-5 shrink-0 text-uge-indigo" aria-hidden="true" />
							<span>
								<strong className="font-semibold text-uge-ink">En train :</strong> Transilien ligne P depuis Paris Gare de l&apos;Est, arrêt Meaux.
							</span>
						</li>
						<li className="flex gap-3">
							<Car className="mt-0.5 h-5 w-5 shrink-0 text-uge-indigo" aria-hidden="true" />
							<span>
								<strong className="font-semibold text-uge-ink">En voiture :</strong> entrez l&apos;adresse ci-dessus dans votre GPS.
							</span>
						</li>
					</ul>
					<a
						href={ITINERAIRE}
						target="_blank"
						rel="noreferrer"
						className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-uge-indigo px-5 text-sm font-semibold text-white transition-colors hover:bg-uge-indigo-dark"
					>
						Calculer mon itinéraire
						<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
						<span className="sr-only">(nouvel onglet)</span>
					</a>
				</div>
				<iframe
					title="Carte de l'IUT de Meaux"
					src={CARTE}
					loading="lazy"
					className="h-[360px] w-full rounded-3xl border border-uge-ink/10 lg:h-full lg:min-h-[440px]"
				/>
			</section>

			<section aria-labelledby="deroulement" className="bg-uge-ink text-white">
				<div className="mx-auto max-w-7xl px-6 py-16 lg:px-9 lg:py-24">
					<div className="flex flex-wrap items-end justify-between gap-6">
						<h2 id="deroulement" className="font-display text-4xl font-bold tracking-[-0.03em] md:text-5xl">Déroulement de la visite</h2>
						<Link to="/programme" className="inline-flex items-center gap-2 font-semibold text-uge-highlight underline-offset-4 hover:underline">
							Voir le programme
						</Link>
					</div>
					<ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
						{ETAPES.map((etape, i) => (
							<li key={etape.titre} className="border-t border-white/25 pt-4">
								<span aria-hidden="true" className="font-display text-3xl font-bold text-uge-highlight">{i + 1}</span>
								<h3 className="mt-3 font-semibold">{etape.titre}</h3>
								<p className="mt-1 text-sm text-white/70">{etape.texte}</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section aria-labelledby="faq" className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-[1fr_2fr] lg:px-9 lg:py-24">
				<h2 id="faq" className="font-display text-4xl font-bold tracking-[-0.03em] md:text-5xl">Questions fréquentes</h2>
				<div className="divide-y divide-uge-ink/10 border-y border-uge-ink/10">
					{FAQ.map((item) => (
						<details key={item.question} className="group">
							<summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
								{item.question}
								<ChevronDown className="h-5 w-5 shrink-0 text-uge-indigo transition-transform group-open:rotate-180" aria-hidden="true" />
							</summary>
							<p className="max-w-2xl pb-6 text-uge-ink/70">{item.reponse}</p>
						</details>
					))}
				</div>
			</section>

			<section aria-labelledby="contact" className="bg-uge-indigo-soft">
				<div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-12 lg:px-9">
					<div>
						<h2 id="contact" className="font-display text-3xl font-bold tracking-[-0.03em]">Contact</h2>
						<p className="mt-2 text-uge-ink/75">
							Département MMI, {jpo.lieu}, {jpo.adresse}
						</p>
					</div>
					<a
						href="https://www.univ-gustave-eiffel.fr/"
						target="_blank"
						rel="noreferrer"
						className="inline-flex min-h-11 items-center gap-2 font-semibold text-uge-indigo underline-offset-4 hover:underline"
					>
						Site de l&apos;Université Gustave Eiffel
						<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
						<span className="sr-only">(nouvel onglet)</span>
					</a>
				</div>
			</section>
		</>
	);
}

type InfoProps = { icone: LucideIcon; titre: string; valeur: string };

function Info({ icone: Icone, titre, valeur }: InfoProps) {
	return (
		<div className="border-t-2 border-uge-indigo pt-4">
			<dt className="flex items-center gap-2 text-sm text-uge-ink/65">
				<Icone className="h-4 w-4 text-uge-indigo" aria-hidden="true" />
				{titre}
			</dt>
			<dd className="mt-1 text-xl font-semibold first-letter:uppercase">{valeur}</dd>
		</div>
	);
}
