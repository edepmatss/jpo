type VisualProps = {
	label: string;
	className?: string;
	/** Teinte du dégradé de remplacement */
	tone?: "indigo" | "dark" | "red";
};

const TONS = {
	indigo: "from-uge-indigo via-[#4a44b0] to-[#8d88d8]",
	dark: "from-uge-ink via-uge-indigo-dark to-uge-indigo",
	red: "from-uge-indigo-dark via-uge-indigo to-uge-red",
};

/**
 * Emplacement d'image (en attendant les vraies photos de l'IUT).
 * Remplacer le dégradé par une <img> garde la même mise en page.
 */
export function Visual({ label, className = "", tone = "indigo" }: VisualProps) {
	return (
		<div
			className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${TONS[tone]} ${className}`}
			role="img"
			aria-label={label}
		>
			<div
				aria-hidden="true"
				className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]"
			/>
			<span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
				{label}
			</span>
		</div>
	);
}
