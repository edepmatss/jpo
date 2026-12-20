import { useEffect, useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { apiFetch } from "../../../services/api";
import ConfirmDelete from "./ConfirmDelete";
import { Surligne } from "../Decor";

const FOND_TYPE: Record<string, string> = {
  MATIERE: "bg-[#ABF30C]",
  SAE: "bg-[#55E5FD]",
  PROJET_TUTORE: "bg-[#104EFD]",
};

type Parcours = {
  idParcours: number;
  idFormation: number;
  intitule: string;
};

type Enseignement = {
  idEnseignement: number;
  idParcours: number;
  intitule: string;
  description: string;
  type: string;
  ordre: number;
  publie: boolean;
};

type EnseignementFormData = {
  intitule: string;
  description: string;
  type: string;
  publie: boolean;
};

type Props = {
  idFormation: number;
  onNext: () => void;
  onBack: () => void;
};

const TYPES_ENSEIGNEMENT = [
  { valeur: "MATIERE", label: "Matière" },
  { valeur: "SAE", label: "SAE" },
  { valeur: "PROJET_TUTORE", label: "Projet tutoré" },
];

const enseignementVide: EnseignementFormData = {
  intitule: "",
  description: "",
  type: "MATIERE",
  publie: false,
};

export default function EnseignementsForm({
  idFormation,
  onNext,
  onBack,
}: Props) {
  const [parcours, setParcours] = useState<Parcours[]>([]);
  const [idParcours, setIdParcours] = useState<number | null>(null);
  const [enseignements, setEnseignements] = useState<Enseignement[]>([]);
  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [error, setError] = useState("");

  // "nouveau" = ajout, un nombre = modification de cet enseignement
  const [edition, setEdition] = useState<number | "nouveau" | null>(null);
  const [formData, setFormData] =
    useState<EnseignementFormData>(enseignementVide);
  const [aSupprimer, setASupprimer] = useState<Enseignement | null>(null);

  async function recuperer() {
    try {
      setError("");
      setChargement(true);

      const [tousParcours, tousEnseignements] = await Promise.all([
        apiFetch<Parcours[]>("/admin/parcours"),
        apiFetch<Enseignement[]>("/admin/enseignements"),
      ]);

      const parcoursFormation = tousParcours.filter(
        (p) => p.idFormation === Number(idFormation),
      );

      setParcours(parcoursFormation);
      setEnseignements(tousEnseignements);
      setIdParcours((actuel) =>
        parcoursFormation.some((p) => p.idParcours === actuel)
          ? actuel
          : (parcoursFormation[0]?.idParcours ?? null),
      );
    } catch (err) {
      console.error("Erreur lors de la récupération :", err);
      setError("Impossible de récupérer les enseignements.");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    recuperer();
  }, [idFormation]);

  const liste = enseignements
    .filter((e) => e.idParcours === idParcours)
    .sort((a, b) => a.ordre - b.ordre);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = e.target;
    setFormData((ancien) => ({ ...ancien, [name]: value }));
  }

  function ajouter() {
    setFormData(enseignementVide);
    setEdition("nouveau");
  }

  function modifier(e: Enseignement) {
    setFormData({
      intitule: e.intitule,
      description: e.description || "",
      type: e.type || "MATIERE",
      publie: e.publie,
    });
    setEdition(e.idEnseignement);
  }

  function annuler() {
    setEdition(null);
    setFormData(enseignementVide);
  }

  async function enregistrer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (idParcours === null) return;

    try {
      setEnregistrement(true);
      setError("");

      const ordre =
        edition === "nouveau"
          ? Math.max(0, ...liste.map((e) => e.ordre)) + 1
          : (liste.find((e) => e.idEnseignement === edition)?.ordre ?? 1);

      const donnees = {
        idParcours,
        intitule: formData.intitule,
        description: formData.description,
        type: formData.type,
        ordre,
        publie: formData.publie,
      };

      if (edition === "nouveau") {
        await apiFetch("/admin/enseignements", {
          method: "POST",
          body: JSON.stringify(donnees),
        });
      } else {
        await apiFetch(`/admin/enseignements/${edition}`, {
          method: "PUT",
          body: JSON.stringify(donnees),
        });
      }

      annuler();
      await recuperer();
    } catch (err) {
      console.error("Erreur lors de l'enregistrement :", err);
      setError("Impossible d'enregistrer l'enseignement.");
    } finally {
      setEnregistrement(false);
    }
  }

  async function changerPublication(id: number) {
    try {
      const maj = await apiFetch<Enseignement>(
        `/admin/enseignements/${id}/publication`,
        { method: "PATCH" },
      );
      setEnseignements((anciens) =>
        anciens.map((e) =>
          e.idEnseignement === id ? { ...e, publie: maj.publie } : e,
        ),
      );
    } catch (err) {
      console.error("Erreur lors du changement de statut :", err);
      setError("Impossible de modifier la publication.");
    }
  }

  async function supprimer() {
    if (!aSupprimer) return;

    try {
      await apiFetch(`/admin/enseignements/${aSupprimer.idEnseignement}`, {
        method: "DELETE",
      });
      setEnseignements((anciens) =>
        anciens.filter((e) => e.idEnseignement !== aSupprimer.idEnseignement),
      );
      setASupprimer(null);
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);
      setError("Impossible de supprimer cet enseignement.");
      setASupprimer(null);
    }
  }

  const classeChamp =
    "w-full rounded-xl border border-uge-ink/15 bg-white px-4 py-3 text-[15px] text-uge-ink outline-none transition focus:border-uge-indigo focus:ring-4 focus:ring-uge-indigo/10";

  if (chargement) {
    return (
      <p className="py-10 text-center text-uge-ink/60">
        Chargement des enseignements...
      </p>
    );
  }

  return (
    <section className="w-full">
      {/* En-tête */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight">
            Les <Surligne couleur="bg-[#4fd5f5]">enseignements</Surligne>
          </h2>
          <p className="mt-1 text-sm text-uge-ink/60">
            {liste.length} enseignement(s) dans ce parcours
          </p>
        </div>

        <button
          type="button"
          onClick={ajouter}
          disabled={idParcours === null || edition !== null}
          className="flex items-center gap-2 rounded-full bg-uge-indigo px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <Plus size={18} />
          Ajouter
        </button>
      </div>

      {error && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-uge-ink/10 bg-white p-4 text-sm">
          <p>{error}</p>
          <button type="button" onClick={recuperer}>
            Réessayer
          </button>
        </div>
      )}

      {parcours.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-uge-ink/5">
          <p className="font-semibold">
            Cette formation n'a pas encore de parcours.
          </p>
          <p className="mt-2 text-sm text-uge-ink/60">
            Ajoute d'abord un parcours pour y rattacher des enseignements.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 rounded-full bg-uge-indigo px-6 py-3 text-sm font-semibold text-white"
          >
            Aller aux parcours
          </button>
        </div>
      ) : (
        <>
          {/* Choix du parcours */}
          <div className="mb-6 flex flex-wrap gap-2">
            {parcours.map((p) => (
              <button
                key={p.idParcours}
                type="button"
                disabled={edition !== null}
                onClick={() => setIdParcours(p.idParcours)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                  p.idParcours === idParcours
                    ? "bg-uge-indigo text-white"
                    : "bg-uge-mist text-uge-ink"
                }`}
              >
                {p.intitule}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
            {/* Liste */}
            <div className="space-y-3">
              {liste.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-uge-ink/5">
                  <p className="font-semibold">
                    Aucun enseignement dans ce parcours.
                  </p>
                  <p className="mt-2 text-sm text-uge-ink/60">
                    Ajoute les cours, TP et projets qui le composent.
                  </p>
                </div>
              ) : (
                liste.map((e) => (
                  <article
                    key={e.idEnseignement}
                    className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-uge-ink/5"
                  >
                    <div className="min-w-0 flex-1 grid grid-cols-1">
                      <h3 className="truncate font-display text-base font-bold">
                        {e.intitule}
                      </h3>
                      <p className="truncate text-xs text-uge-ink/50">
                        {e.description || "Aucune description"}
                      </p>
                    </div>

                    {e.type && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          FOND_TYPE[e.type] ?? "bg-gray-100"
                        }`}
                      >
                        {TYPES_ENSEIGNEMENT.find((t) => t.valeur === e.type)
                          ?.label ?? e.type}
                      </span>
                    )}

                    <button
                      type="button"
                      role="switch"
                      aria-checked={e.publie}
                      aria-label="Publié"
                      onClick={() => changerPublication(e.idEnseignement)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        e.publie ? "bg-uge-indigo" : "bg-uge-ink/20"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
                          e.publie ? "left-6" : "left-1"
                        }`}
                      />
                    </button>

                    <div className="flex items-center gap-3 border-l border-uge-ink/10 pl-4">
                      <button
                        type="button"
                        title="Modifier"
                        onClick={() => modifier(e)}
                        className="transition hover:opacity-60"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        type="button"
                        title="Supprimer"
                        onClick={() => setASupprimer(e)}
                        className="transition hover:opacity-60"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>

            {/* Éditeur */}
            <aside className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-uge-ink/5 lg:sticky lg:top-8">
              {edition === null ? (
                <p className="text-sm text-uge-ink/60">
                  Sélectionne un enseignement à modifier ou ajoute-en un
                  nouveau.
                </p>
              ) : (
                <form onSubmit={enregistrer} className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold">
                      {edition === "nouveau"
                        ? "Nouvel enseignement"
                        : "Éditer l'enseignement"}
                    </h3>
                    <button
                      type="button"
                      onClick={annuler}
                      aria-label="Annuler"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Intitulé *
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
                      Type *
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      className={classeChamp}
                    >
                      {TYPES_ENSEIGNEMENT.map((t) => (
                        <option key={t.valeur} value={t.valeur}>
                          {t.label}
                        </option>
                      ))}
                    </select>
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
                      onChange={(ev) =>
                        setFormData({ ...formData, publie: ev.target.checked })
                      }
                      className="h-4 w-4 accent-uge-indigo"
                    />
                    Publier cet enseignement
                  </label>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={annuler}
                      className="rounded-full border border-uge-ink/15 px-5 py-3 text-sm font-semibold"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={enregistrement}
                      className="rounded-full bg-uge-indigo px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {enregistrement ? "Enregistrement..." : "Enregistrer"}
                    </button>
                  </div>
                </form>
              )}
            </aside>
          </div>
        </>
      )}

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

      {aSupprimer && (
        <ConfirmDelete
          intitule={aSupprimer.intitule}
          objet="enseignement"
          onCancel={() => setASupprimer(null)}
          onConfirm={supprimer}
        />
      )}
    </section>
  );
}
