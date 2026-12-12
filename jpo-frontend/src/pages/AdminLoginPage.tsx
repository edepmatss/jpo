import { useId, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { loginAdmin } from "../services/authService";
import { TwoFactorForm } from "../components/auth/TwoFactorForm";
import type { AuthResponse } from "../types/auth";

const EASE = [0.22, 1, 0.36, 1] as const;

export function AdminLoginPage() {
	const navigate = useNavigate();
	const { user, completeLogin } = useAuth();

	const identifiantId = useId();
	const mdpId = useId();
	const rememberId = useId();

	const [step, setStep] = useState<"CREDENTIALS" | "2FA">("CREDENTIALS");
	const [identifiant, setIdentifiant] = useState("");
	const [motDePasse, setMotDePasse] = useState("");
	const [voirMdp, setVoirMdp] = useState(false);
	const [seRappelerDeMoi, setSeRappelerDeMoi] = useState(false);
	const [infoMessage, setInfoMessage] = useState<string | undefined>();
	const [erreur, setErreur] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	// deja connecté -> redirection dashboard
	if (user?.role === "ADMIN") {
		return <Navigate to="/jpo/admin/dashboard" replace />;
	}

	// envoi identifiant + mdp admin -> si ok passe a l'etape 2FA
	async function handleCredentialsSubmit(e: FormEvent) {
		e.preventDefault();
		const cleanId = identifiant.trim();
		if (!cleanId || !motDePasse) {
			setErreur(
				"Veuillez renseigner votre identifiant et votre mot de passe.",
			);
			return;
		}

		setLoading(true);
		setErreur(null);
		try {
			const res = await loginAdmin({ identifiant: cleanId, motDePasse });
			setInfoMessage(res.message);
			setStep("2FA");
		} catch (err) {
			setErreur(
				err instanceof Error
					? err.message
					: "Identifiants administrateur invalides.",
			);
		} finally {
			setLoading(false);
		}
	}

	// new f(x) callback succes 2FA admin -> stocke session + redirige dashboard
	function handle2faSuccess(res: AuthResponse) {
		completeLogin(res);
		navigate("/jpo/admin/dashboard", { replace: true });
	}

	return (
		<section className="grid min-h-[calc(100vh-84px)] lg:grid-cols-2">
			{/* panneau gauche sombre */}
			<div className="relative hidden overflow-hidden bg-gradient-to-br from-uge-ink via-uge-navy to-uge-indigo-dark p-10 text-white lg:flex lg:flex-col lg:justify-between">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-uge-indigo/35 blur-3xl"
				/>
				<div
					aria-hidden="true"
					className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-uge-red/20 blur-3xl"
				/>

				<div className="relative z-10 max-w-md pt-8">
					<span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-white/90 uppercase">
						<Lock className="h-3.5 w-3.5" aria-hidden="true" />
						Accès restreint
					</span>
					<p className="mt-5 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.03em]">
						Pilotage JPO MMI Meaux.
					</p>
					<p className="mt-4 text-[15px] leading-relaxed text-white/70">
						Gestion des participants, scan des QR codes de présence,
						planning des ateliers, contenus de formation et
						statistiques en direct.
					</p>
				</div>
			</div>

			{/* panneau form droite */}
			<div className="flex items-center justify-center bg-white px-6 py-14 sm:px-10 lg:px-16">
				<div className="w-full max-w-md">
					<motion.div
						initial={{ opacity: 0, y: 14 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.45, ease: EASE }}
					>
						<span className="inline-flex items-center gap-1.5 rounded-full bg-uge-indigo-soft px-3 py-1 text-xs font-semibold text-uge-indigo">
							<Lock className="h-3.5 w-3.5" aria-hidden="true" />
							Espace Administration
						</span>
						<h1 className="mt-4 font-display text-4xl leading-[1.05] font-extrabold tracking-[-0.03em] text-uge-ink sm:text-5xl">
							Connexion{" "}
							<span className="bg-uge-highlight px-1.5 box-decoration-clone">
								administrateur
							</span>
						</h1>
						<p className="mt-4 text-[15px] text-uge-ink/70">
							Utilisez votre identifiant administrateur pour
							accéder au tableau de bord.
						</p>
					</motion.div>

					<div className="mt-8">
						{step === "CREDENTIALS" ? (
							<form
								onSubmit={handleCredentialsSubmit}
								className="space-y-5"
								noValidate
							>
								<div>
									<label
										htmlFor={identifiantId}
										className="mb-1.5 block text-sm font-semibold text-uge-ink"
									>
										Identifiant
									</label>
									<input
										id={identifiantId}
										type="text"
										autoComplete="username"
										required
										placeholder="ex. admin_soum"
										value={identifiant}
										onChange={(e) => {
											setIdentifiant(e.target.value);
											if (erreur) setErreur(null);
										}}
										className="h-12 w-full rounded-xl border border-uge-ink/15 bg-white px-4 text-[15px] text-uge-ink transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-uge-ink/35 hover:border-uge-ink/30 focus:border-uge-indigo focus:ring-4 focus:ring-uge-indigo/15"
									/>
								</div>

								<div>
									<label
										htmlFor={mdpId}
										className="mb-1.5 block text-sm font-semibold text-uge-ink"
									>
										Mot de passe
									</label>
									<div className="relative">
										<input
											id={mdpId}
											type={voirMdp ? "text" : "password"}
											autoComplete="current-password"
											required
											placeholder="••••••••"
											value={motDePasse}
											onChange={(e) => {
												setMotDePasse(e.target.value);
												if (erreur) setErreur(null);
											}}
											className="h-12 w-full rounded-xl border border-uge-ink/15 bg-white px-4 pr-12 text-[15px] text-uge-ink transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-uge-ink/35 hover:border-uge-ink/30 focus:border-uge-indigo focus:ring-4 focus:ring-uge-indigo/15"
										/>
										<button
											type="button"
											onClick={() =>
												setVoirMdp((v) => !v)
											}
											aria-label={
												voirMdp
													? "Masquer le mot de passe"
													: "Afficher le mot de passe"
											}
											className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-uge-ink/50 transition-colors hover:text-uge-indigo"
										>
											{voirMdp ? (
												<EyeOff className="h-5 w-5" />
											) : (
												<Eye className="h-5 w-5" />
											)}
										</button>
									</div>
								</div>

								<label
									htmlFor={rememberId}
									className="inline-flex cursor-pointer items-center gap-2 text-sm text-uge-ink/75"
								>
									<input
										id={rememberId}
										type="checkbox"
										checked={seRappelerDeMoi}
										onChange={(e) =>
											setSeRappelerDeMoi(e.target.checked)
										}
										className="h-4 w-4 rounded border-uge-ink/25 accent-uge-indigo"
									/>
									Se souvenir de moi (7 jours)
								</label>

								<AnimatePresence initial={false}>
									{erreur && (
										<motion.p
											role="alert"
											initial={{ opacity: 0, y: -4 }}
											animate={{ opacity: 1, y: 0 }}
											exit={{ opacity: 0, y: -4 }}
											className="rounded-xl border border-uge-red/25 bg-uge-red/5 px-4 py-3 text-sm font-medium text-uge-red"
										>
											{erreur}
										</motion.p>
									)}
								</AnimatePresence>

								<button
									type="submit"
									disabled={loading}
									className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-uge-indigo px-6 text-[15px] font-semibold text-white transition-all hover:bg-uge-indigo-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
								>
									{loading ? (
										<>
											<Loader2
												className="h-4 w-4 animate-spin"
												aria-hidden="true"
											/>
											Envoi du code…
										</>
									) : (
										<>
											Connexion administrateur
											<ArrowRight
												className="h-4 w-4"
												aria-hidden="true"
											/>
										</>
									)}
								</button>
							</form>
						) : (
							<TwoFactorForm
								emailOuIdentifiant={identifiant.trim()}
								seRappelerDeMoi={seRappelerDeMoi}
								infoMessage={infoMessage}
								onSuccess={handle2faSuccess}
								onBack={() => setStep("CREDENTIALS")}
							/>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}
