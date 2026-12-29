// tableau de bord admin (/jpo/admin/dashboard) : les chiffres clés de la JPO
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
	getDashboardStats,
	type CreneauStats,
	type DashboardStats,
} from "../services/adminStatsService";

export function AdminDashboardPage() {
	const { user } = useAuth();
	const [stats, setStats] = useState<DashboardStats | null>(null);
	const [erreur, setErreur] = useState(false);

	useEffect(() => {
		getDashboardStats()
			.then(setStats)
			.catch(() => setErreur(true));
	}, []);

	return (
		<div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
			<h1 className="font-display text-3xl font-bold tracking-[-0.03em]">
				Bonjour {user?.prenom}
			</h1>

			{erreur && (
				<p role="alert" className="mt-6 font-semibold text-uge-red">
					Les chiffres n&apos;ont pas pu être chargés. Rechargez la page ou reconnectez-vous.
				</p>
			)}

			{!stats && !erreur && <p className="mt-6 text-uge-ink/70">Chargement…</p>}

			{stats && (
				<>
					<p className="mt-1 text-uge-ink/70">{stats.titreJpo}</p>

					<div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
						<Chiffre titre="Inscrits" valeur={stats.frequentation.totalInscrits} />
						<Chiffre titre="Visiteurs du site" valeur={stats.visites.visiteursUniquesSite} />
						<Chiffre titre="Visiteurs de la visite 3D" valeur={stats.visites.visiteursUniquesVisiteVirtuelle} />
						<Chiffre titre="Réponses au formulaire" valeur={stats.totalSoumissionsFormulaire} />
					</div>

					<div className="mt-4 grid items-start gap-4 xl:grid-cols-3">
						<section className="rounded-2xl bg-white p-5 xl:col-span-2">
							<h2 className="font-semibold">Remplissage des créneaux</h2>
							{stats.remplissageCreneaux.length === 0 && (
								<p className="mt-4 text-sm text-uge-ink/70">Aucun créneau pour le moment.</p>
							)}
							<ul className="mt-3 divide-y divide-uge-ink/10">
								{stats.remplissageCreneaux.map((c) => (
									<LigneCreneau key={c.idCreneau} creneau={c} />
								))}
							</ul>
						</section>

						<section className="rounded-2xl bg-white p-5">
							<h2 className="font-semibold">Présence</h2>
							<p className="my-4 font-display text-5xl font-bold tracking-[-0.03em] text-uge-indigo">
								{stats.frequentation.tauxPresencePourcent} %
							</p>
							<Barre taux={stats.frequentation.tauxPresencePourcent} />
							<p className="mt-5 text-sm">Présents : {stats.frequentation.totalPresents}</p>
							<p className="mt-2 text-sm">Pas encore arrivés : {stats.frequentation.totalAbsents}</p>
						</section>
					</div>
				</>
			)}
		</div>
	);
}

function Chiffre({ titre, valeur }: { titre: string; valeur: number }) {
	return (
		<div className="rounded-2xl bg-white p-5">
			<p className="text-sm text-uge-ink/70">{titre}</p>
			<p className="mt-3 font-display text-3xl font-bold tracking-[-0.03em]">{valeur}</p>
		</div>
	);
}

function LigneCreneau({ creneau }: { creneau: CreneauStats }) {
	return (
		<li className="grid items-center gap-x-6 gap-y-2 py-3.5 sm:grid-cols-[1fr_8rem_7rem]">
			<div className="text-sm">
				<p className="font-semibold">{creneau.titreEvenement}</p>
				{/* "10:00:00" -> "10:00" */}
				<p className="text-uge-ink/65">
					{creneau.heureDebut.slice(0, 5)} – {creneau.heureFin.slice(0, 5)}
				</p>
			</div>
			<Barre taux={creneau.tauxRemplissagePourcent ?? 0} />
			<p className="text-sm sm:text-right">
				{creneau.placesPrises} / {creneau.capaciteMax ?? "illimité"}
			</p>
		</li>
	);
}

function Barre({ taux }: { taux: number }) {
	return (
		<div className="h-2 overflow-hidden rounded-full bg-uge-highlight">
			<div className="h-full bg-uge-indigo" style={{ width: `${taux}%` }} />
		</div>
	);
}
