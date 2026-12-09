import { WordReveal } from "../motion/WordReveal";

export function ManifestoSection() {
	return (
		<section className="mx-auto max-w-5xl px-6 py-24 lg:py-36">
			<WordReveal
				className="font-display text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-uge-ink md:text-5xl"
				text="À Meaux, on apprend en faisant. Des sites, des films, des mondes en 3D, des projets menés en équipe du premier croquis jusqu'à la mise en ligne."
				accents={["faisant", "équipe"]}
			/>
		</section>
	);
}
