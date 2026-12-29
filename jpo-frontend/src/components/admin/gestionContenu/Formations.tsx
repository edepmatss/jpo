
import { apiFetch } from "../../../services/api";
import { useEffect, useState } from "react";
import { Eye, Pencil, Trash2, Plus } from "lucide-react";
import ConfirmDelete from "./ConfirmDelete";

// Structure des données reçues depuis le backend
type Formation = {
    idFormation: number;
    intitule: string;
    description: string;
    objectifs: string;
    competences: string;
    duree: string;
    conditionsAdmission: string;
    debouches: string;
    poursuiteEtudes: string;
    publie: boolean;
};

type Parcours = {
    idParcours: number;
    idFormation: number;
    intituleFormation: string;
    intitule: string;
    description: string;
    publie: boolean;
    enseignements: unknown[] | null;
};

type Enseignements = {
    idEnseignement: number;
    idParcours: number;
    intituleEnseignement: string;
    intitule: string;
    description: string;
    type: unknown[] | null;
    ordre: number;
    publie: boolean;
};

export default function Formations({ onNext, onAdd }: { onNext: () => void, onAdd: (id:string) => void}) {
    const [formations, setFormations] = useState<Formation[]>([]);
    const [error, setError] = useState("");
    const [formationASupprimer, setFormationASupprimer] = useState<Formation | null>(null);
    const [nbParcours, setNbParcours] = useState<Record<number, number>>({});
    const [nbEnseignements, setNbEnseignements] = useState<Record<number, number>>({});
    const [parcours, setParcours] = useState<Parcours[]>([]);

    // Récupération des formations
    async function recupFormations() {
        try {
            setError("");

            const data = await apiFetch<Formation[]>("/admin/formations");

            setFormations(data);

        } catch (err) {
            console.error("Erreur lors de la récupération :", err);
            setError("Impossible de récupérer les formations.");
        }
    }

    async function deleteFormation() {
        try {
            await apiFetch(
                `/admin/formations/${formationASupprimer?.idFormation}`,
                { method: "DELETE" }
            );

            setFormations((anciennes) =>
                anciennes.filter(
                    (f) => f.idFormation !== formationASupprimer?.idFormation
                )
            );

            setFormationASupprimer(null);
        } catch (error) {
            console.error("Erreur lors de la suppression :", error);
            setError("Impossible de supprimer cette formation.");
            setFormationASupprimer(null);
        }
    }

    async function recupParcours() {
    try {
        const data = await apiFetch<Parcours[]>("/admin/parcours");

        setParcours(data);

        const compte: Record<number, number> = {};

        data.forEach((p) => {
            compte[p.idFormation] = (compte[p.idFormation] || 0) + 1;
        });

        setNbParcours(compte);
        return data;

    } catch (err) {
        console.error("Erreur lors de la récupération des parcours :", err);
        setError("Impossible de récupérer les parcours.");
    }
}

    async function recupEnseignements(parcours: Parcours[]) {
    try {
        const data = await apiFetch<Enseignements[]>("/admin/enseignements");

        const compte: Record<number, number> = {};

        data.forEach((enseignement) => {
            const parcoursFormation = parcours.find(
                (p) => p.idParcours === enseignement.idParcours
            );

            if (parcoursFormation) {
                const idFormation = parcoursFormation.idFormation;

                compte[idFormation] = (compte[idFormation] || 0) + 1;
            }
        });

        setNbEnseignements(compte);

    } catch (err) {
        console.error("Erreur lors de la récupération des enseignements :", err);
        setError("Impossible de récupérer les enseignements.");
    }
}

        useEffect(() => {
        async function chargerDonnees() {
            await recupFormations();
            const parcoursRecus = await recupParcours();
            if (parcoursRecus) {
                await recupEnseignements(parcoursRecus);
            }
        }

        chargerDonnees();
    }, []);

    // Affichage en cas d'erreur
    if (error) {
        return (
            <div className="p-4">
                <p className="text-red-600">{error}</p>
                <button onClick={recupFormations}>
                    Réessayer
                </button>
            </div>
        );
    }

    return (
        <div className="w-full">

            {/* En-tête */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold">
                        Mes formations
                    </h2>
                    <p className="text-gray-500">
                        {formations.length} formation(s) enregistrée(s)
                    </p>
                </div>

                <button className="flex items-center gap-2 rounded-full bg-uge-indigo ps-6 pe-8 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" onClick={onNext}>
                    <Plus size={18} />
                    Ajouter
                </button>
            </div>

            {/* Liste des formations */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">

                {formations.length === 0 ? (
                    <p>Aucune formation enregistrée.</p>
                ) : (
                    formations.map((formation) => (
                        <div
                            key={formation.idFormation}
                            className="bg-white p-5 rounded-xl shadow-sm border border-gray-200"
                        >
                            <div className="flex justify-between items-start mb-3">

                                <h3 className="text-lg font-bold">
                                    {formation.intitule}
                                </h3>

                                <span className={`text-xs px-3 py-1 rounded-full ${
                                    formation.publie
                                        ? "bg-green-100 text-green-700"
                                        : "bg-gray-100 text-gray-600"
                                }`}>
                                    {formation.publie ? "Publié" : "Brouillon"}
                                </span>

                            </div>

                            <div className="flex justify-between items-center">
                                <p className="text-gray-600 text-sm mb-4">
                                   {nbParcours[formation.idFormation] || 0} parcour(s) - {nbEnseignements[formation.idFormation] || 0} enseignement(s) - 0 ressource(s)
                                </p>
                                <div className="flex gap-3">
                                    {/* renvoi vers la page de la formation correspondante */}
                                    <button title="Voir">
                                        <Eye size={18} />
                                    </button>

                                    <button title="Modifier" onClick={() => onAdd(String(formation.idFormation))}>
                                        <Pencil size={18} />
                                    </button>

                                    <button
                                        title="Supprimer"
                                        onClick={() => setFormationASupprimer(formation)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                            </div>
                        </div>
                    ))
                )}

            </div>
            {formationASupprimer && (
                <ConfirmDelete
                    intitule={formationASupprimer.intitule}
                    onCancel={() => setFormationASupprimer(null)}
                    onConfirm={deleteFormation}
                />
            )}
        </div>
    );
}
