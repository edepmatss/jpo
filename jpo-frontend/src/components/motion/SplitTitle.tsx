import { m as motion } from "framer-motion";

type SplitTitleProps = {
	/** Texte du titre. Un "\n" force un retour à la ligne. */
	text: string;
	/** Petit libellé au-dessus du titre (optionnel) */
	eyebrow?: string;
	className?: string;
	eyebrowClassName?: string;
	as?: "h1" | "h2" | "h3";
	/** Mots à surligner (bloc lavande derrière le bas des lettres) */
	highlight?: string[];
};

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Titre dont chaque mot monte depuis un masque quand il entre dans l'écran,
 * précédé d'un libellé qui glisse depuis la gauche.
 */
export function SplitTitle({ text, eyebrow, className = "", eyebrowClassName = "", as = "h2", highlight = [] }: SplitTitleProps) {
	const Titre = motion[as];
	const lignes = text.split("\n");
	let index = 0;

	return (
		<motion.div initial="cache" whileInView="visible" viewport={{ once: true, margin: "0px 0px -15% 0px" }}>
			{eyebrow && (
				<motion.p
					className={`mb-4 text-xs font-semibold tracking-[0.18em] text-uge-red uppercase ${eyebrowClassName}`}
					variants={{ cache: { opacity: 0, x: -24 }, visible: { opacity: 1, x: 0 } }}
					transition={{ duration: 0.7, ease: EASE }}
				>
					{eyebrow}
				</motion.p>
			)}
			<Titre className={className} aria-label={text.replace(/\n/g, " ")}>
				{lignes.map((ligne, l) => (
					<span key={l} className="block" aria-hidden="true">
						{ligne.split(" ").map((mot) => {
							const i = index++;
							return (
								<span key={`${mot}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
									<motion.span
										className="inline-block"
										variants={{ cache: { y: "110%", rotate: 4 }, visible: { y: "0%", rotate: 0 } }}
										transition={{ duration: 0.9, delay: 0.08 + i * 0.06, ease: EASE }}
									>
										{highlight.includes(mot.replace(/[.,;:!?]/g, "")) ? (
											<span className="relative inline-block">
												<span aria-hidden="true" className="absolute -right-[0.06em] -left-[0.08em] bottom-[0.1em] h-[0.34em] bg-uge-highlight" />
												<span className="relative">{mot}</span>
											</span>
										) : (
											mot
										)}
										{" "}
									</motion.span>
								</span>
							);
						})}
					</span>
				))}
			</Titre>
		</motion.div>
	);
}
