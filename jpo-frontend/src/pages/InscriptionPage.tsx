import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m as motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Check, Eye, EyeOff, Loader2, MapPin, Calendar, Box, Clock, Route } from "lucide-react";
import { SplitTitle } from "../components/motion/SplitTitle";
import { apiFetch } from "../services/api";

const EASE = [0.22, 1, 0.36, 1] as const;

const STATUTS = ["Lycéen(ne)", "Étudiant(e)", "Parent", "Autre"];
const CRENEAUX = ["9h30", "10h30", "11h30", "14h00", "15h30"];

const AVANTAGES = [
	{ icone: Box, texte: "Accès à la visite virtuelle 3D" },
	{ icone: Clock, texte: "Choix de votre créneau d'arrivée" },
	{ icone: Route, texte: "Itinéraire personnalisé dans Mon Espace" },
];

// Mêmes règles que le backend (RegisterRequest)
const REGLES_MDP = [
	{ label: "8 caractères", test: (v: string) => v.length >= 8 },
	{ label: "1 majuscule", test: (v: string) => /[A-Z]/.test(v) },
	{ label: "1 minuscule", test: (v: string) => /[a-z]/.test(v) },
	{ label: "1 chiffre", test: (v: string) => /\d/.test(v) },
	{ label: "1 caractère spécial", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Champs = {
	nom: string;
	prenom: string;
	email: string;
	motDePasse: string;
	statut: string;
	etablissement: string;
	creneau: string;
	rgpd: boolean;
};

type Erreurs = Partial<Record<keyof Champs, string>>;

function valider(c: Champs): Erreurs {
	const e: Erreurs = {};
	if (!c.nom.trim()) e.nom = "Le nom est obligatoire";
	if (!c.prenom.trim()) e.prenom = "Le prénom est obligatoire";
	if (!c.email.trim()) e.email = "L'adresse e-mail est obligatoire";
	else if (!EMAIL_OK.test(c.email.trim())) e.email = "Adresse e-mail invalide";
	if (!REGLES_MDP.every((r) => r.test(c.motDePasse))) e.motDePasse = "Le mot de passe ne respecte pas toutes les règles";
	if (!c.rgpd) e.rgpd = "Merci d'accepter pour valider votre inscription";
	return e;
}

/* ---------- Champ avec libellé flottant ---------- */

type ChampProps = {
	label: string;
	value: string;
	onChange: (v: string) => void;
	onBlur?: () => void;
	erreur?: string;
	valide?: boolean;
	type?: string;
	autoComplete?: string;
	requis?: boolean;
	suffixe?: ReactNode;
};

function Champ({ label, value, onChange, onBlur, erreur, valide, type = "text", autoComplete, requis, suffixe }: ChampProps) {
	const id = useId();
	return (
		<div>
			<motion.div
				className="relative"
				animate={erreur ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
				transition={{ duration: 0.4 }}
			>
				<input
					id={id}
					type={type}
					value={value}
					placeholder=" "
					autoComplete={autoComplete}
					aria-invalid={!!erreur}
					aria-describedby={erreur ? `${id}-err` : undefined}
					onChange={(e) => onChange(e.target.value)}
					onBlur={onBlur}
					className={`peer h-14 w-full rounded-xl border bg-white px-4 pt-5 pb-1.5 text-[15px] text-uge-ink transition-[border-color,box-shadow] duration-200 outline-none focus:ring-4 ${
						erreur
							? "border-uge-red focus:ring-uge-red/15"
							: "border-uge-ink/15 hover:border-uge-ink/30 focus:border-uge-indigo focus:ring-uge-indigo/15"
					} ${suffixe ? "pr-12" : ""}`}
				/>
				<label
					htmlFor={id}
					className="pointer-events-none absolute top-1/2 left-4 origin-left -translate-y-1/2 text-[15px] text-uge-ink/55 transition-all duration-200 peer-focus:top-4 peer-focus:scale-[0.78] peer-focus:font-semibold peer-focus:text-uge-indigo peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:scale-[0.78] peer-[:not(:placeholder-shown)]:font-semibold"
				>
					{label}
					{requis && <span className="text-uge-red"> *</span>}
				</label>
				<div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1">
					<AnimatePresence>
						{valide && !suffixe && (
							<motion.span
								initial={{ scale: 0, rotate: -45 }}
								animate={{ scale: 1, rotate: 0 }}
								exit={{ scale: 0 }}
								transition={{ type: "spring", stiffness: 500, damping: 22 }}
								className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white"
							>
								<Check className="h-3.5 w-3.5" strokeWidth={3} />
							</motion.span>
						)}
					</AnimatePresence>
					{suffixe}
				</div>
			</motion.div>
			<AnimatePresence initial={false}>
				{erreur && (
					<motion.p
						id={`${id}-err`}
						role="alert"
						initial={{ opacity: 0, height: 0, y: -4 }}
						animate={{ opacity: 1, height: "auto", y: 0 }}
						exit={{ opacity: 0, height: 0, y: -4 }}
						transition={{ duration: 0.25, ease: EASE }}
						className="overflow-hidden pt-1.5 pl-1 text-sm text-uge-red"
					>
						{erreur}
					</motion.p>
				)}
			</AnimatePresence>
		</div>
	);
}

/* ---------- Pastilles de choix ---------- */

function Pastilles({ label, options, valeur, onChange }: { label: string; options: string[]; valeur: string; onChange: (v: string) => void }) {
	return (
		<fieldset>
			<legend className="mb-2.5 text-sm font-semibold text-uge-ink">{label}</legend>
			<div className="flex flex-wrap gap-2">
				{options.map((o) => {
					const actif = o === valeur;
					return (
						<motion.button
							key={o}
							type="button"
							aria-pressed={actif}
							onClick={() => onChange(o)}
							whileTap={{ scale: 0.93 }}
							animate={actif ? { scale: [1, 1.08, 1] } : { scale: 1 }}
							transition={{ duration: 0.3 }}
							className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 ${
								actif
									? "border-uge-indigo bg-uge-indigo text-white shadow-[0_6px_18px_-6px_rgba(47,42,134,0.6)]"
									: "border-uge-ink/15 bg-white text-uge-ink/75 hover:border-uge-indigo/50 hover:text-uge-indigo"
							}`}
						>
							{o}
						</motion.button>
					);
				})}
			</div>
		</fieldset>
	);
}

/* ---------- Billet d'entrée qui se remplit en direct ---------- */

function Billet({ prenom, nom, statut, creneau, valide }: { prenom: string; nom: string; statut: string; creneau: string; valide: boolean }) {
	// Inclinaison 3D qui suit la souris
	const mx = useMotionValue(0);
	const my = useMotionValue(0);
	const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 15 });
	const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 15 });
	const nomComplet = [prenom, nom].filter(Boolean).join(" ");

	return (
		<motion.div
			initial={{ opacity: 0, y: 40, rotate: -4 }}
			animate={{ opacity: 1, y: 0, rotate: -2 }}
			transition={{ duration: 1, delay: 0.5, ease: EASE }}
			style={{ perspective: 1000 }}
			onMouseMove={(e) => {
				const r = e.currentTarget.getBoundingClientRect();
				mx.set((e.clientX - r.left) / r.width - 0.5);
				my.set((e.clientY - r.top) / r.height - 0.5);
			}}
			onMouseLeave={() => {
				mx.set(0);
				my.set(0);
			}}
		>
			<motion.div
				style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
				className="relative overflow-hidden rounded-3xl bg-uge-indigo text-white shadow-[0_30px_60px_-20px_rgba(47,42,134,0.55)]"
			>
				{/* Halos animés */}
				<motion.div
					aria-hidden="true"
					className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-uge-red/50 blur-3xl"
					animate={{ x: [0, -30, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }}
					transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
				/>
				<motion.div
					aria-hidden="true"
					className="absolute -bottom-28 -left-10 h-64 w-64 rounded-full bg-uge-highlight/40 blur-3xl"
					animate={{ x: [0, 40, 0], y: [0, -20, 0] }}
					transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
				/>

				<div className="relative flex">
					<div className="flex-1 p-6 md:p-7">
						<div className="flex items-center justify-between">
							<p className="text-[11px] font-semibold tracking-[0.2em] text-white/60 uppercase">Billet d&apos;entrée</p>
							<span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">JPO 2027</span>
						</div>

						<div className="mt-6 min-h-[4.5rem]">
							<p className="text-xs text-white/55">Visiteur</p>
							<AnimatePresence mode="wait">
								<motion.p
									key={nomComplet ? "nom" : "vide"}
									initial={{ opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -8 }}
									transition={{ duration: 0.25 }}
									className={`font-display text-2xl leading-tight font-extrabold tracking-[-0.03em] break-words md:text-3xl ${nomComplet ? "" : "text-white/35"}`}
								>
									{nomComplet || "Votre nom ici"}
								</motion.p>
							</AnimatePresence>
						</div>

						<dl className="mt-5 grid grid-cols-3 gap-3 border-t border-dashed border-white/25 pt-5 text-sm">
							<div>
								<dt className="text-[11px] text-white/55">Date</dt>
								<dd className="mt-0.5 flex items-center gap-1 font-semibold"><Calendar className="h-3.5 w-3.5 opacity-70" />30/01</dd>
							</div>
							<div>
								<dt className="text-[11px] text-white/55">Arrivée</dt>
								<AnimatePresence mode="wait">
									<motion.dd key={creneau} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-0.5 font-semibold tabular-nums">
										{creneau}
									</motion.dd>
								</AnimatePresence>
							</div>
							<div>
								<dt className="text-[11px] text-white/55">Profil</dt>
								<AnimatePresence mode="wait">
									<motion.dd key={statut} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-0.5 truncate font-semibold">
										{statut.replace(/\(.*\)/, "")}
									</motion.dd>
								</AnimatePresence>
							</div>
						</dl>
						<p className="mt-4 flex items-center gap-1.5 text-xs text-white/60"><MapPin className="h-3.5 w-3.5" />IUT de Meaux · 9h – 17h</p>
					</div>

					{/* Talon détachable avec faux QR code */}
					<div className="relative w-24 shrink-0 border-l-2 border-dashed border-white/25 md:w-28">
						<span aria-hidden="true" className="absolute -top-3 -left-3 h-6 w-6 rounded-full bg-uge-mist" />
						<span aria-hidden="true" className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-uge-mist" />
						<div className="flex h-full flex-col items-center justify-center gap-2 p-3">
							<div className="relative grid grid-cols-5 gap-0.5 rounded-lg bg-white p-1.5" aria-hidden="true">
								{Array.from({ length: 25 }, (_, i) => (
									<motion.span
										key={i}
										className="h-2.5 w-2.5 rounded-[2px] bg-uge-ink md:h-3 md:w-3"
										initial={false}
										animate={{ opacity: valide ? ((i * 7 + 3) % 5 < 3 ? 1 : 0.08) : 0.1 }}
										transition={{ delay: valide ? i * 0.02 : 0 }}
									/>
								))}
							</div>
							<p className="text-center text-[10px] leading-tight text-white/60">{valide ? "QR code envoyé par e-mail" : "QR code après inscription"}</p>
						</div>
					</div>
				</div>
			</motion.div>
		</motion.div>
	);
}

/* ---------- Page ---------- */

export function InscriptionPage() {
	const [champs, setChamps] = useState<Champs>({
		nom: "",
		prenom: "",
		email: "",
		motDePasse: "",
		statut: STATUTS[0],
		etablissement: "",
		creneau: CRENEAUX[0],
		rgpd: false,
	});
	const [touches, setTouches] = useState<Partial<Record<keyof Champs, boolean>>>({});
	const [voirMdp, setVoirMdp] = useState(false);
	const [envoi, setEnvoi] = useState<"repos" | "envoi" | "ok">("repos");
	const [erreurServeur, setErreurServeur] = useState("");

	const erreurs = valider(champs);
	const maj = <K extends keyof Champs>(k: K, v: Champs[K]) => setChamps((c) => ({ ...c, [k]: v }));
	const toucher = (k: keyof Champs) => setTouches((t) => ({ ...t, [k]: true }));
	const erreurDe = (k: keyof Champs) => (touches[k] ? erreurs[k] : undefined);
	const reglesOk = REGLES_MDP.filter((r) => r.test(champs.motDePasse)).length;

	async function soumettre(e: FormEvent) {
		e.preventDefault();
		setTouches({ nom: true, prenom: true, email: true, motDePasse: true, rgpd: true });
		if (Object.keys(erreurs).length > 0) return;
		setEnvoi("envoi");
		setErreurServeur("");
		try {
			await apiFetch("/auth/register", {
				method: "POST",
				body: JSON.stringify({
					nom: champs.nom.trim(),
					prenom: champs.prenom.trim(),
					email: champs.email.trim(),
					motDePasse: champs.motDePasse,
				}),
			});
			setEnvoi("ok");
		} catch (err) {
			setEnvoi("repos");
			setErreurServeur(
				err instanceof Error && err.message.includes("409")
					? "Un compte existe déjà avec cette adresse e-mail."
					: "L'inscription n'a pas pu être envoyée. Réessayez dans un instant.",
			);
		}
	}

	return (
		<section className="relative overflow-hidden bg-uge-mist">
			{/* Grille de points en fond */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:radial-gradient(rgba(47,42,134,0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
			/>

			<div className="relative mx-auto grid max-w-7xl gap-12 px-6 pt-14 pb-20 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-9 lg:pt-20 lg:pb-28">
				{/* Colonne gauche */}
				<div className="lg:sticky lg:top-28 lg:self-start">
					<SplitTitle
						as="h1"
						eyebrow="Inscription · gratuite"
						text={"Inscription\nJPO"}
						highlight={["JPO"]}
						className="font-display text-6xl leading-[0.92] font-extrabold tracking-[-0.045em] text-uge-ink md:text-8xl"
					/>
					<motion.p
						initial={{ opacity: 0, y: 16 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
						className="mt-6 max-w-md text-lg leading-relaxed text-uge-ink/70"
					>
						Réservez votre place pour le samedi 30 janvier 2027. Votre billet se crée pendant que vous remplissez le formulaire.
					</motion.p>

					<ul className="mt-7 space-y-3">
						{AVANTAGES.map((a, i) => (
							<motion.li
								key={a.texte}
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ duration: 0.6, delay: 0.45 + i * 0.1, ease: EASE }}
								className="flex items-center gap-3 text-[15px] text-uge-ink/80"
							>
								<span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-uge-indigo shadow-sm ring-1 ring-uge-ink/5">
									<a.icone className="h-4 w-4" />
								</span>
								{a.texte}
							</motion.li>
						))}
					</ul>

					<div className="mt-10 hidden max-w-md lg:block">
						<Billet prenom={champs.prenom.trim()} nom={champs.nom.trim()} statut={champs.statut} creneau={champs.creneau} valide={envoi === "ok"} />
					</div>
				</div>

				{/* Colonne droite : formulaire */}
				<motion.div
					initial={{ opacity: 0, y: 40 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
					className="relative rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgba(20,18,46,0.25)] ring-1 ring-uge-ink/5 md:p-9"
				>
					<AnimatePresence mode="wait">
						{envoi === "ok" ? (
							<motion.div
								key="ok"
								initial={{ opacity: 0, scale: 0.96 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ duration: 0.5, ease: EASE }}
								className="flex min-h-[32rem] flex-col items-center justify-center text-center"
								role="status"
							>
								<motion.div
									initial={{ scale: 0 }}
									animate={{ scale: 1 }}
									transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
									className="grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_12px_30px_-8px_rgba(16,185,129,0.6)]"
								>
									<Check className="h-10 w-10" strokeWidth={3} />
								</motion.div>
								<h2 className="mt-6 font-display text-3xl font-extrabold tracking-[-0.03em] text-uge-ink">C&apos;est noté, {champs.prenom.trim()} !</h2>
								<p className="mt-3 max-w-sm text-uge-ink/70">
									Un e-mail de confirmation vient d&apos;être envoyé à <strong className="text-uge-ink">{champs.email.trim()}</strong>. Cliquez sur le lien qu&apos;il contient pour activer votre compte.
								</p>
								<Link
									to="/programme"
									className="group mt-8 inline-flex items-center gap-2 rounded-full bg-uge-indigo px-7 py-3.5 font-semibold text-white transition-transform hover:scale-[1.03]"
								>
									Voir le programme
									<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
								</Link>
							</motion.div>
						) : (
							<motion.form key="form" noValidate onSubmit={soumettre} exit={{ opacity: 0, y: -12 }} className="space-y-5">
								<div>
									<h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-uge-ink">Vos informations</h2>
									<p className="mt-1 text-sm text-uge-ink/60">Les champs marqués d&apos;un <span className="text-uge-red">*</span> sont obligatoires.</p>
								</div>

								<div className="grid gap-5 sm:grid-cols-2">
									<Champ label="Nom" requis autoComplete="family-name" value={champs.nom} onChange={(v) => maj("nom", v)} onBlur={() => toucher("nom")} erreur={erreurDe("nom")} valide={!!champs.nom.trim()} />
									<Champ label="Prénom" requis autoComplete="given-name" value={champs.prenom} onChange={(v) => maj("prenom", v)} onBlur={() => toucher("prenom")} erreur={erreurDe("prenom")} valide={!!champs.prenom.trim()} />
								</div>

								<Champ label="E-mail" requis type="email" autoComplete="email" value={champs.email} onChange={(v) => maj("email", v)} onBlur={() => toucher("email")} erreur={erreurDe("email")} valide={!erreurs.email} />

								<div>
									<Champ
										label="Mot de passe"
										requis
										type={voirMdp ? "text" : "password"}
										autoComplete="new-password"
										value={champs.motDePasse}
										onChange={(v) => maj("motDePasse", v)}
										onBlur={() => toucher("motDePasse")}
										erreur={erreurDe("motDePasse")}
										suffixe={
											<button
												type="button"
												onClick={() => setVoirMdp((s) => !s)}
												aria-label={voirMdp ? "Masquer le mot de passe" : "Afficher le mot de passe"}
												className="grid h-9 w-9 place-items-center rounded-lg text-uge-ink/50 transition-colors hover:bg-uge-mist hover:text-uge-indigo"
											>
												{voirMdp ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
											</button>
										}
									/>
									{/* Jauge de robustesse */}
									<div className="mt-3 flex gap-1.5" aria-hidden="true">
										{REGLES_MDP.map((_, i) => (
											<div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-uge-ink/10">
												<motion.div
													className={`h-full rounded-full ${reglesOk === 5 ? "bg-emerald-500" : reglesOk >= 3 ? "bg-amber-400" : "bg-uge-red"}`}
													initial={false}
													animate={{ width: i < reglesOk ? "100%" : "0%" }}
													transition={{ duration: 0.35, ease: EASE }}
												/>
											</div>
										))}
									</div>
									<ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5">
										{REGLES_MDP.map((r) => {
											const ok = r.test(champs.motDePasse);
											return (
												<li key={r.label} className={`flex items-center gap-1.5 text-xs transition-colors duration-200 ${ok ? "text-emerald-600" : "text-uge-ink/55"}`}>
													<motion.span
														animate={{ scale: ok ? [1, 1.4, 1] : 1 }}
														transition={{ duration: 0.3 }}
														className={`grid h-4 w-4 place-items-center rounded-full ${ok ? "bg-emerald-500 text-white" : "bg-uge-ink/10"}`}
													>
														{ok && <Check className="h-2.5 w-2.5" strokeWidth={4} />}
													</motion.span>
													{r.label}
												</li>
											);
										})}
									</ul>
								</div>

								<Pastilles label="Vous êtes" options={STATUTS} valeur={champs.statut} onChange={(v) => maj("statut", v)} />

								<Champ label="Établissement actuel" autoComplete="organization" value={champs.etablissement} onChange={(v) => maj("etablissement", v)} />

								<Pastilles label="Créneau d'arrivée" options={CRENEAUX} valeur={champs.creneau} onChange={(v) => maj("creneau", v)} />

								{/* Case RGPD personnalisée */}
								<div>
									<label className="group flex cursor-pointer items-start gap-3 rounded-xl p-1 text-sm text-uge-ink/75">
										<input type="checkbox" className="peer sr-only" checked={champs.rgpd} onChange={(e) => { maj("rgpd", e.target.checked); toucher("rgpd"); }} />
										<span
											className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-uge-indigo/20 ${
												champs.rgpd ? "border-uge-indigo bg-uge-indigo" : erreurDe("rgpd") ? "border-uge-red" : "border-uge-ink/25 group-hover:border-uge-indigo"
											}`}
										>
											<svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
												<motion.path d="M3 8.5l3.2 3L13 4.5" initial={false} animate={{ pathLength: champs.rgpd ? 1 : 0 }} transition={{ duration: 0.25 }} />
											</svg>
										</span>
										<span>
											J&apos;accepte que mes données soient utilisées pour l&apos;organisation de la JPO et de recevoir les informations qui s&apos;y rapportent (RGPD). <span className="text-uge-red">*</span>
										</span>
									</label>
									<AnimatePresence initial={false}>
										{erreurDe("rgpd") && (
											<motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pl-9 text-sm text-uge-red">
												{erreurDe("rgpd")}
											</motion.p>
										)}
									</AnimatePresence>
								</div>

								<AnimatePresence>
									{erreurServeur && (
										<motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-xl bg-uge-red/10 px-4 py-3 text-sm text-uge-red-dark">
											{erreurServeur}
										</motion.p>
									)}
								</AnimatePresence>

								<motion.button
									type="submit"
									disabled={envoi === "envoi"}
									whileHover={{ scale: 1.015 }}
									whileTap={{ scale: 0.98 }}
									className="group relative flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-uge-indigo font-semibold text-white shadow-[0_14px_30px_-12px_rgba(47,42,134,0.7)] disabled:cursor-wait"
								>
									{/* Reflet qui balaie le bouton au survol */}
									<span aria-hidden="true" className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/20 transition-transform duration-0 group-hover:translate-x-[600%] group-hover:duration-700" />
									{envoi === "envoi" ? (
										<>
											<Loader2 className="h-5 w-5 animate-spin" /> Envoi en cours…
										</>
									) : (
										<>
											Valider mon inscription
											<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
										</>
									)}
								</motion.button>

								<p className="text-center text-sm text-uge-ink/60">
									Déjà inscrit ?{" "}
									<Link to="/connexion" className="font-semibold text-uge-indigo underline-offset-4 hover:underline">
										Se connecter
									</Link>
								</p>
							</motion.form>
						)}
					</AnimatePresence>
				</motion.div>

				{/* Sur mobile, le billet passe sous le formulaire */}
				<div className="mx-auto w-full max-w-md lg:hidden">
					<Billet prenom={champs.prenom.trim()} nom={champs.nom.trim()} statut={champs.statut} creneau={champs.creneau} valide={envoi === "ok"} />
				</div>
			</div>
		</section>
	);
}
