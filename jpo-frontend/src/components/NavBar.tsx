import { useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { m as motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import logo from "../assets/logocomplet.png";

const LIENS = [
	{ to: "/", label: "Accueil" },
	{ to: "/formation", label: "MMI" },
	{ to: "/programme", label: "JPO" },
	{ to: "/visite-virtuelle", label: "Visite" },
	{ to: "/infos", label: "Infos" },
	{ to: "/avis", label: "Avis" },
];

function classeLien({ isActive }: { isActive: boolean }) {
	return `relative z-10 block rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors duration-300 ${
		isActive ? "text-uge-indigo" : "text-uge-ink/75 hover:text-uge-ink"
	}`;
}

type Indicateur = { left: number; width: number; visible: boolean };

export default function NavBar() {
	const [ouvert, setOuvert] = useState(false);
	const { pathname } = useLocation();
	const listeRef = useRef<HTMLUListElement>(null);
	const [indicateur, setIndicateur] = useState<Indicateur>({ left: 0, width: 0, visible: false });
	const [cachee, setCachee] = useState(false);
	const { scrollY } = useScroll();

	// La barre disparaît quand on descend et revient dès qu'on remonte
	useMotionValueEvent(scrollY, "change", (y) => {
		const avant = scrollY.getPrevious() ?? 0;
		setCachee(y > avant && y > 140);
	});

	// Place la pastille derrière le lien actif (NavLink pose aria-current="page")
	useLayoutEffect(() => {
		const liste = listeRef.current;
		if (!liste) return;

		const placer = () => {
			const actif = liste.querySelector<HTMLElement>('a[aria-current="page"]');
			setIndicateur(
				actif
					? { left: actif.offsetLeft, width: actif.offsetWidth, visible: true }
					: (i) => ({ ...i, visible: false }),
			);
		};

		placer();
		const observer = new ResizeObserver(placer);
		observer.observe(liste);
		return () => observer.disconnect();
	}, [pathname]);

	return (
		<motion.header
			className="sticky top-0 z-50 border-b border-uge-ink/8 bg-white/90 backdrop-blur-md"
			animate={{ y: cachee && !ouvert ? "-100%" : "0%" }}
			transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
			onFocusCapture={() => setCachee(false)}
		>
			<div className="mx-auto flex h-[84px] max-w-7xl items-center justify-between gap-6 px-6 lg:px-9">
				<Link
					to="/"
					aria-label="Accueil JPO MMI Meaux"
					className="shrink-0"
				>
					<img
						src={logo}
						alt="JPO MMI Meaux"
						width={104}
						height={73}
						className="h-11 w-auto"
					/>
				</Link>

				<nav
					aria-label="Navigation principale"
					className="hidden md:block"
				>
					<ul ref={listeRef} className="relative flex items-center gap-1">
						{LIENS.map((lien) => (
							<li key={lien.to}>
								<NavLink
									to={lien.to}
									end={lien.to === "/"}
									className={classeLien}
								>
									{lien.label}
								</NavLink>
							</li>
						))}
						<span
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-uge-indigo-soft transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
							style={{
								width: indicateur.width,
								transform: `translateX(${indicateur.left}px)`,
								opacity: indicateur.visible ? 1 : 0,
							}}
						/>
					</ul>
				</nav>

				<div className="hidden md:flex items-center gap-5">
					<Link
						to="/connexion"
						className="text-[15px] text-uge-ink transition-colors hover:text-uge-indigo"
					>
						Connexion
					</Link>
					<Link
						to="/inscription"
						className="inline-flex items-center gap-1.5 rounded-full bg-uge-indigo px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-uge-indigo-dark active:scale-[0.98]"
					>
						S&apos;inscrire
						<ArrowRight className="h-4 w-4" />
					</Link>
				</div>

				<button
					type="button"
					className="md:hidden p-2 -mr-2 text-uge-ink"
					aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
					aria-expanded={ouvert}
					onClick={() => setOuvert((v) => !v)}
				>
					{ouvert ? (
						<X className="h-6 w-6" />
					) : (
						<Menu className="h-6 w-6" />
					)}
				</button>
			</div>

			{ouvert && (
				<nav
					aria-label="Navigation mobile"
					className="md:hidden border-t border-uge-ink/8 px-6 pb-6"
				>
					<ul className="flex flex-col gap-1 pt-3">
						{LIENS.map((lien) => (
							<li key={lien.to}>
								<NavLink
									to={lien.to}
									end={lien.to === "/"}
									onClick={() => setOuvert(false)}
									className={({ isActive }) =>
										`block rounded-lg px-3 py-2.5 ${isActive ? "bg-uge-indigo-soft font-semibold text-uge-indigo" : "text-uge-ink"}`
									}
								>
									{lien.label}
								</NavLink>
							</li>
						))}
					</ul>
					<div className="mt-4 flex items-center gap-4">
						<Link
							to="/connexion"
							onClick={() => setOuvert(false)}
							className="text-uge-ink"
						>
							Connexion
						</Link>
						<Link
							to="/inscription"
							onClick={() => setOuvert(false)}
							className="inline-flex items-center gap-1.5 rounded-full bg-uge-indigo px-4 py-2 text-sm font-semibold text-white"
						>
							S&apos;inscrire
							<ArrowRight className="h-4 w-4" />
						</Link>
					</div>
				</nav>
			)}
		</motion.header>
	);
}
