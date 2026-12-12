// formulaire 2FA (code 6 chiffres) reutilisé pour login participant + admin
import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { verify2fa } from "../../services/authService";
import type { AuthResponse } from "../../types/auth";

const EASE = [0.22, 1, 0.36, 1] as const;

interface TwoFactorFormProps {
	emailOuIdentifiant: string;
	seRappelerDeMoi: boolean;
	infoMessage?: string;
	onSuccess: (res: AuthResponse) => void;
	onBack: () => void;
}

// validation code 2FA
export function TwoFactorForm({
	emailOuIdentifiant,
	seRappelerDeMoi,
	infoMessage,
	onSuccess,
	onBack,
}: TwoFactorFormProps) {
	const inputId = useId();
	const [code, setCode] = useState("");
	const [erreur, setErreur] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	// garde uniquement les chiffres
	function handleCodeChange(valeur: string) {
		const chiffres = valeur.replace(/\D/g, "").slice(0, 6);
		setCode(chiffres);
		if (erreur) setErreur(null);
	}

	// envoi code 2FA au back -> si ok appelle onSuccess(res)
	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		if (code.length !== 6) {
			setErreur("Veuillez saisir les 6 chiffres du code.");
			return;
		}

		setLoading(true);
		setErreur(null);
		try {
			const res = await verify2fa({
				emailOuIdentifiant,
				code,
				seRappelerDeMoi,
			});
			onSuccess(res);
		} catch (err) {
			setErreur(
				err instanceof Error ? err.message : "Code invalide ou expiré.",
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<motion.div
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.4, ease: EASE }}
		>
			<div className="mb-6 inline-flex items-center gap-2 rounded-full bg-uge-indigo-soft px-3.5 py-1.5 text-xs font-semibold text-uge-indigo">
				<ShieldCheck className="h-4 w-4" aria-hidden="true" />
				Vérification en deux étapes
			</div>

			<p className="mb-6 text-[15px] leading-relaxed text-uge-ink/70">
				{infoMessage ||
					"Un code à 6 chiffres vient d'être envoyé par e-mail."}{" "}
				<span className="font-medium text-uge-ink">
					({emailOuIdentifiant})
				</span>
			</p>

			<form onSubmit={handleSubmit} className="space-y-5" noValidate>
				<div>
					<label
						htmlFor={inputId}
						className="mb-2 block text-sm font-semibold text-uge-ink"
					>
						Code de vérification (6 chiffres)
					</label>
					<motion.div
						animate={
							erreur ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }
						}
						transition={{ duration: 0.4 }}
					>
						<input
							id={inputId}
							type="text"
							inputMode="numeric"
							autoComplete="one-time-code"
							maxLength={6}
							autoFocus
							placeholder="000000"
							value={code}
							onChange={(e) => handleCodeChange(e.target.value)}
							aria-invalid={!!erreur}
							aria-describedby={
								erreur ? `${inputId}-err` : undefined
							}
							className={`h-14 w-full rounded-xl border bg-white px-4 text-center font-display text-2xl font-bold tracking-[0.45em] text-uge-ink tabular-nums transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-uge-ink/20 focus:ring-4 ${
								erreur
									? "border-uge-red focus:ring-uge-red/15"
									: "border-uge-ink/15 hover:border-uge-ink/30 focus:border-uge-indigo focus:ring-uge-indigo/15"
							}`}
						/>
					</motion.div>

					<AnimatePresence initial={false}>
						{erreur && (
							<motion.p
								id={`${inputId}-err`}
								role="alert"
								initial={{ opacity: 0, height: 0, y: -4 }}
								animate={{ opacity: 1, height: "auto", y: 0 }}
								exit={{ opacity: 0, height: 0, y: -4 }}
								transition={{ duration: 0.25, ease: EASE }}
								className="overflow-hidden pt-2 text-sm text-uge-red"
							>
								{erreur}
							</motion.p>
						)}
					</AnimatePresence>
				</div>

				<button
					type="submit"
					disabled={loading || code.length !== 6}
					className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-uge-indigo px-6 text-[15px] font-semibold text-white transition-all hover:bg-uge-indigo-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
				>
					{loading ? (
						<>
							<Loader2
								className="h-4 w-4 animate-spin"
								aria-hidden="true"
							/>
							Vérification…
						</>
					) : (
						<>
							Valider le code
							<ArrowRight
								className="h-4 w-4"
								aria-hidden="true"
							/>
						</>
					)}
				</button>

				<button
					type="button"
					onClick={onBack}
					disabled={loading}
					className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-sm font-medium text-uge-ink/65 transition-colors hover:text-uge-indigo"
				>
					<ArrowLeft className="h-4 w-4" aria-hidden="true" />
					Revenir aux identifiants
				</button>
			</form>
		</motion.div>
	);
}
