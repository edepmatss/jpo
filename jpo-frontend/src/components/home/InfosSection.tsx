import { Link } from "react-router-dom";
import { ArrowUpRight, Box, MessageSquareText, PenLine } from "lucide-react";
import { Reveal } from "../motion/Reveal";
import { SplitTitle } from "../motion/SplitTitle";

const INFOS = [
	{ icone: PenLine, titre: "Inscription", texte: "Réservez vos créneaux d'ateliers.", to: "/inscription" },
	{ icone: MessageSquareText, titre: "QCM & Avis", texte: "Testez-vous et donnez votre avis.", to: "/avis" },
	{ icone: Box, titre: "Maquette 3D", texte: "Visitez l'IUT depuis chez vous.", to: "/visite-virtuelle" },
];

export function InfosSection() {
	return (
		<section className="mx-auto max-w-7xl px-6 py-20 lg:px-9 lg:py-28">
			<div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
				<SplitTitle eyebrow="Avant de venir" text={"Infos\npratiques"} className="font-display text-4xl font-bold tracking-[-0.03em] md:text-6xl" />
				<ul className="grid gap-4 sm:grid-cols-3">
					{INFOS.map((info, i) => (
						<Reveal as="li" key={info.titre} delay={i * 0.08}>
							<Link
								to={info.to}
								className="group flex h-full flex-col rounded-2xl border border-uge-ink/10 p-6 transition-colors hover:border-uge-indigo hover:bg-uge-indigo hover:text-white"
							>
								<div className="flex items-center justify-between">
									<info.icone className="h-6 w-6 text-uge-indigo transition-colors group-hover:text-white" />
									<ArrowUpRight className="h-5 w-5 opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
								</div>
								<h3 className="mt-10 text-lg font-semibold">{info.titre}</h3>
								<p className="mt-1 text-sm opacity-70">{info.texte}</p>
							</Link>
						</Reveal>
					))}
				</ul>
			</div>
		</section>
	);
}
