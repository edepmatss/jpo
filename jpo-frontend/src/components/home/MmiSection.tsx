import { Box, Clapperboard, Code2, Rocket } from "lucide-react";
import { m as motion } from "framer-motion";
import { Reveal } from "../motion/Reveal";
import { SplitTitle } from "../motion/SplitTitle";
import { TiltCard } from "../motion/TiltCard";

const DOMAINES = [
	{
		icone: Clapperboard,
		titre: "Design graphique et audiovisuel",
		texte: "Image, vidéo, motion design, identité visuelle.",
	},
	{
		icone: Code2,
		titre: "Développement web",
		texte: "Front-end, back-end, hébergement et infrastructure.",
	},
	{
		icone: Box,
		titre: "3D et réalité virtuelle",
		texte: "Modélisation, Unity, expériences immersives.",
	},
	{
		icone: Rocket,
		titre: "Projet et entrepreneuriat",
		texte: "Gestion de projet, management, portfolio.",
	},
];

export function MmiSection() {
	return (
		<section className="bg-uge-mist">
			<div className="mx-auto max-w-7xl px-6 py-20 lg:px-9 lg:py-28">
				<SplitTitle eyebrow="Le BUT MMI" text="La MMI, c'est quoi ?" className="font-display text-4xl font-bold tracking-[-0.03em] md:text-6xl" />

				<ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{DOMAINES.map((d, i) => (
						<Reveal as="li" key={d.titre} delay={i * 0.08}>
							<TiltCard className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-white p-6 lg:aspect-square shadow-[0_1px_0_rgba(20,18,46,0.06)] ring-1 ring-uge-ink/6 transition-shadow hover:shadow-xl hover:shadow-uge-indigo/10">
								{/*
									Grand chiffre en filigrane, à droite, entièrement dans la carte.
									Le titre et le texte (en bas) passent par-dessus.
								*/}
								<motion.span
									aria-hidden="true"
									className="pointer-events-none absolute top-[30%] right-5 font-display text-[8.5rem] leading-[0.8] font-extrabold tracking-[-0.07em] text-uge-indigo/[0.13] transition-all duration-500 select-none group-hover:-translate-y-2 group-hover:text-uge-indigo/[0.22]"
									initial={{ y: 80, opacity: 0 }}
									whileInView={{ y: 0, opacity: 1 }}
									viewport={{ once: true }}
									transition={{ duration: 1.1, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
								>
									0{i + 1}
								</motion.span>

								<span className="relative grid h-12 w-12 place-items-center rounded-lg bg-uge-indigo text-white transition-transform duration-300 group-hover:rotate-[-6deg]">
									<d.icone className="h-5 w-5" />
								</span>

								<div className="relative mt-auto">
									<h3 className="font-display text-2xl leading-tight font-bold tracking-[-0.02em]">{d.titre}</h3>
									<p className="mt-3 text-sm leading-relaxed text-uge-ink/70">{d.texte}</p>
								</div>
							</TiltCard>
						</Reveal>
					))}
				</ul>
			</div>
		</section>
	);
}
