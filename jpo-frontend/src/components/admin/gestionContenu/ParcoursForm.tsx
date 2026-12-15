
import { useEffect, useState, type FormEvent } from "react";
import {
    ChevronDown,
    ChevronUp,
    Plus,
    Pencil,
    Trash2,
    X,
    Check,
} from "lucide-react";
import { apiFetch } from "../../../services/api";
import ConfirmDelete from "./ConfirmDelete";

type Parcours = {
    idParcours: number;
    idFormation: number;
    intituleFormation: string;
    intitule: string;
    description: string;
    publie: boolean;
    enseignements: unknown[] | null;
};

type ParcoursFormData = {
    intitule: string;
    description: string;
    publie: boolean;
};

type Props = {
    idFormation: number;
    onNext: () => void;
    onBack: () => void;
};

const parcoursVide: ParcoursFormData = {
    intitule: "",
    description: "",
    publie: false,
};

export default function ParcoursForm({
    idFormation,
    onNext,
    onBack,
}: Props) {
    const [parcours, setParcours] = useState<Parcours[]>([]);
    const [chargement, setChargement] = useState(true);
    const [enregistrement, setEnregistrement] = useState(false);
    const [error, setError] = useState("");

    const [parcoursOuvert, setParcoursOuvert] = useState<number | null>(null);
    const [parcoursEnEdition, setParcoursEnEdition] = useState<number | null>(null);
    const [ajoutEnCours, setAjoutEnCours] = useState(false);

    const [formData, setFormData] = useState<ParcoursFormData>(parcoursVide);
    const [parcoursASupprimer, setParcoursASupprimer] = useState<Parcours | null>(null);

    // Récupération des parcours associés à la formation sélectionnée
    async function recupererParcours() {
        try {
            setError("");
            setChargement(true);

            const data = await apiFetch<Parcours[]>("/admin/parcours");

            // On ne conserve que les parcours de cette formation
            const parcoursFormation = data.filter(
                (p) => p.idFormation === Number(idFormation)
            );

            setParcours(parcoursFormation);
        } catch (err) {
            console.error("Erreur lors de la récupération des parcours :", err);
            setError("Impossible de récupérer les parcours.");
        } finally {
            setChargement(false);
        }
    }

    useEffect(() => {
        if (!idFormation) {
            setError("Aucune formation n'a été sélectionnée.");
            setChargement(false);
            return;
        }

        recupererParcours();
    }, [idFormation]);

    // Ouvrir ou fermer une carte
    function toggleParcours(id: number) {
        setParcoursOuvert((ancien) => ancien === id ? null : id);
    }

    // Modifier un champ du formulaire
    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;

        setFormData((ancien) => ({
            ...ancien,
            [name]: value,
        }));
    }

    // Préparer la modification d'un parcours
    function modifierParcours(p: Parcours) {
        setAjoutEnCours(false);
        setParcoursOuvert(p.idParcours);
        setParcoursEnEdition(p.idParcours);

        setFormData({
            intitule: p.intitule,
            description: p.description || "",
            publie: p.publie,
        });
    }

    // Préparer la création d'un parcours
    function ajouterParcours() {
        setParcoursEnEdition(null);
        setParcoursOuvert(null);
        setFormData(parcoursVide);
        setAjoutEnCours(true);
    }

    // Annuler l'édition ou l'ajout
    function annulerEdition() {
        setParcoursEnEdition(null);
        setAjoutEnCours(false);
        setFormData(parcoursVide);
    }

    // Enregistrer un parcours : POST ou PUT
    async function enregistrerParcours(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!idFormation) {
            setError("Impossible d'enregistrer un parcours sans formation.");
            return;
        }

        try {
            setEnregistrement(true);
            setError("");

            const donnees = {
                idFormation: Number(idFormation),
                intitule: formData.intitule,
                description: formData.description,
                publie: formData.publie,
            };

            if (parcoursEnEdition !== null) {
                await apiFetch(`/admin/parcours/${parcoursEnEdition}`, {
                    method: "PUT",
                    body: JSON.stringify(donnees),
                });
            } else {
                await apiFetch("/admin/parcours", {
                    method: "POST",
                    body: JSON.stringify(donnees),
                });
            }

            annulerEdition();
            await recupererParcours();

        } catch (err) {
            console.error("Erreur lors de l'enregistrement :", err);
            setError("Impossible d'enregistrer le parcours.");
        } finally {
            setEnregistrement(false);
        }
    }

    // Supprimer un parcours
    async function supprimerParcours() {
        if (!parcoursASupprimer) return;

        try {
            await apiFetch(`/admin/parcours/${parcoursASupprimer.idParcours}`, {
                method: "DELETE",
            });

            setParcours((anciens) =>
                anciens.filter(
                    (p) => p.idParcours !== parcoursASupprimer.idParcours
                )
            );

            setParcoursASupprimer(null);

        } catch (err) {
            console.error("Erreur lors de la suppression :", err);
            setError("Impossible de supprimer ce parcours.");
            setParcoursASupprimer(null);
        }
    }

    const classeChamp =
        "w-full rounded-xl border border-uge-ink/15 bg-white px-4 py-3 text-[15px] text-uge-ink outline-none transition focus:border-uge-indigo focus:ring-4 focus:ring-uge-indigo/10";

    if (chargement) {
        return <p className="py-10 text-center text-uge-ink/60">Chargement des parcours...</p>;
    }

    return (
        <section className="w-full">

            {/* En-tête */}
            <div className="mb-8 flex items-center justify-between gap-4">
                <div>
                    <p className="text-sm text-uge-ink/50">
                        Formation sélectionnée : {parcours[0]?.intituleFormation || `ID ${idFormation}`}
                    </p>
                    <h2 className="font-display text-3xl font-extrabold tracking-tight">
                        Les parcours
                    </h2>
                    <p className="mt-1 text-sm text-uge-ink/60">
                        {parcours.length} parcours enregistré(s)
                    </p>
                </div>

                <button
                    type="button"
                    onClick={ajouterParcours}
                    disabled={ajoutEnCours || parcoursEnEdition !== null}
                    className="flex items-center gap-2 rounded-full bg-uge-indigo px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                    <Plus size={18} />
                    Ajouter
                </button>
            </div>

            {error && (
                <div className="mb-5 flex items-center justify-between rounded-xl border border-uge-ink/10 bg-white p-4 text-sm">
                    <p>{error}</p>
                    <button type="button" onClick={recupererParcours}>
                        Réessayer
                    </button>
                </div>
            )}

            {/* Formulaire de création */}
            {ajoutEnCours && (
                <div className="mb-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-uge-ink/5">
                    <div className="mb-5 flex items-center justify-between">
                        <h3 className="font-display text-xl font-bold">
                            Nouveau parcours
                        </h3>
                        <button type="button" onClick={annulerEdition} aria-label="Annuler">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={enregistrerParcours} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Intitulé du parcours *
                            </label>
                            <input
                                name="intitule"
                                value={formData.intitule}
                                onChange={handleChange}
                                placeholder="Entrez l'intitulé du parcours"
                                maxLength={150}
                                required
                                className={classeChamp}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Présentez ce parcours..."
                                rows={4}
                                className={classeChamp}
                            />
                        </div>

                        <label className="flex items-center gap-3 text-sm">
                            <input
                                type="checkbox"
                                checked={formData.publie}
                                onChange={(e) =>
                                    setFormData({ ...formData, publie: e.target.checked })
                                }
                                className="h-4 w-4 accent-uge-indigo"
                            />
                            Publier ce parcours
                        </label>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={annulerEdition}
                                className="rounded-full border border-uge-ink/15 px-5 py-3 text-sm font-semibold"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                disabled={enregistrement}
                                className="rounded-full bg-uge-indigo px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                            >
                                {enregistrement ? "Enregistrement..." : "Créer le parcours"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Liste des parcours */}
            <div className="space-y-4">
                {parcours.length === 0 && !ajoutEnCours ? (
                    <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-uge-ink/5">
                        <p className="font-semibold">Aucun parcours pour cette formation.</p>
                        <p className="mt-2 text-sm text-uge-ink/60">
                            Tu peux commencer par en ajouter un.
                        </p>
                    </div>
                ) : (
                    parcours.map((p) => {
                        const estOuvert = parcoursOuvert === p.idParcours;
                        const estEnEdition = parcoursEnEdition === p.idParcours;

                        return (
                            <article
                                key={p.idParcours}
                                className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-uge-ink/5"
                            >
                                {/* En-tête de la carte */}
                                <div className="flex items-center justify-between gap-4 p-5">
                                    <button
                                        type="button"
                                        onClick={() => toggleParcours(p.idParcours)}
                                        className="flex min-w-0 flex-1 items-center justify-between gap-4 text-left"
                                    >
                                        <div className="min-w-0">
                                            <h3 className="truncate font-display text-lg font-bold">
                                                {p.intitule}
                                            </h3>
                                            <p className="mt-1 text-xs text-uge-ink/50">
                                                {p.enseignements?.length || 0} enseignement(s)
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-3">
                                            <span className="rounded-full bg-uge-mist px-3 py-1 text-xs font-medium">
                                                {p.publie ? "Publié" : "Brouillon"}
                                            </span>
                                            {estOuvert ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
                                        </div>
                                    </button>

                                    <div className="flex items-center gap-3 border-l border-uge-ink/10 pl-4">
                                        <button
                                            type="button"
                                            title="Modifier"
                                            onClick={() => modifierParcours(p)}
                                            className="transition hover:opacity-60"
                                            disabled={ajoutEnCours || (parcoursEnEdition !== null && !estEnEdition)}
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            type="button"
                                            title="Supprimer"
                                            onClick={() => setParcoursASupprimer(p)}
                                            className="transition hover:opacity-60"
                                            disabled={ajoutEnCours || parcoursEnEdition !== null}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Contenu déroulant */}
                                {estOuvert && (
                                    <div className="border-t border-uge-ink/10 bg-uge-mist/30 p-5">
                                        {estEnEdition ? (
                                            <form onSubmit={enregistrerParcours} className="space-y-5">
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold">
                                                        Intitulé du parcours *
                                                    </label>
                                                    <input
                                                        name="intitule"
                                                        value={formData.intitule}
                                                        onChange={handleChange}
                                                        maxLength={150}
                                                        required
                                                        className={classeChamp}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold">
                                                        Description
                                                    </label>
                                                    <textarea
                                                        name="description"
                                                        value={formData.description}
                                                        onChange={handleChange}
                                                        rows={4}
                                                        className={classeChamp}
                                                    />
                                                </div>

                                                <label className="flex items-center gap-3 text-sm">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.publie}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, publie: e.target.checked })
                                                        }
                                                        className="h-4 w-4 accent-uge-indigo"
                                                    />
                                                    Publier ce parcours
                                                </label>

                                                <div className="flex justify-end gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={annulerEdition}
                                                        className="rounded-full border border-uge-ink/15 px-5 py-3 text-sm font-semibold"
                                                    >
                                                        Annuler
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={enregistrement}
                                                        className="flex items-center gap-2 rounded-full bg-uge-indigo px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                                                    >
                                                        <Check size={17} />
                                                        {enregistrement ? "Enregistrement..." : "Enregistrer"}
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <div>
                                                <p className="whitespace-pre-line text-sm leading-relaxed text-uge-ink/70">
                                                    {p.description || "Aucune description renseignée."}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </article>
                        );
                    })
                )}
            </div>

            {/* Navigation */}
            <div className="mt-10 flex justify-between border-t border-uge-ink/15 pt-6">
                <button
                    type="button"
                    onClick={onBack}
                    className="rounded-full border border-uge-ink/15 px-6 py-3 text-sm font-semibold transition hover:bg-uge-mist"
                >
                    Retour
                </button>

                <button
                    type="button"
                    onClick={onNext}
                    className="rounded-full bg-uge-indigo px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90"
                >
                    Continuer →
                </button>
            </div>

            {/* Confirmation de suppression */}
            {parcoursASupprimer && (
                <ConfirmDelete
                    intitule={parcoursASupprimer.intitule}
                    objet="parcours"
                    onCancel={() => setParcoursASupprimer(null)}
                    onConfirm={supprimerParcours}
                />
            )}
        </section>
    );
}
