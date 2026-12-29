import { useEffect, useState, type FormEvent } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { apiFetch } from "../../../services/api";
import ConfirmDelete from "./ConfirmDelete";
import { Surligne } from "../Decor";

const FOND_RESSOURCE: Record<string, string> = {
  PDF: "bg-[#eaff2e]",
  LIEN: "bg-[#4fd5f5]",
  VIDEO: "bg-[#a6e22e]",
  IMAGE: "bg-[#2f6bff] text-white",
  AUTRE: "bg-uge-mist",
};

type Ressource = {
  idRessource: number;
  idFormation: number;
  titre: string;
  type: string;
  url: string;
  dateAjout: string;
  publie: boolean;
};

type Formation = {
  idFormation: number;
  intitule: string;
};

type RessourceFormData = {
  titre: string;
  type: string;
  url: string;
  publie: boolean;
};

type Props = {
  idFormation: number;
  onNext: () => void;
  onBack: () => void;
};

const ressourceVide: RessourceFormData = {
  titre: "",
  type: "PDF",
  url: "",
  publie: false,
};

const TYPES = [
  { valeur: "PDF", label: "PDF" },
  { valeur: "LIEN", label: "Lien" },
  { valeur: "VIDEO", label: "Vidéo" },
  { valeur: "IMAGE", label: "Image" },
  { valeur: "AUTRE", label: "Autre" },
];

export default function RessourceForm({ idFormation, onNext, onBack }: Props) {
  const [ressources, setRessources] = useState<Ressource[]>([]);
  const [nomFormation, setNomFormation] = useState("");
  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [error, setError] = useState("");

  // "nouveau" = ajout, un nombre = modification de cette ressource
  const [edition, setEdition] = useState<number | "nouveau" | null>(null);
  const [formData, setFormData] = useState<RessourceFormData>(ressourceVide);
  const [aSupprimer, setASupprimer] = useState<Ressource | null>(null);

  async function recuperer() {
    try {
      setError("");
      setChargement(true);

      const [toutesRessources, formations] = await Promise.all([
        apiFetch<Ressource[]>("/admin/ressources"),
        apiFetch<Formation[]>("/admin/formations"),
      ]);

      setRessources(
        toutesRessources.filter((r) => r.idFormation === Number(idFormation)),
      );
      setNomFormation(
        formations.find((f) => f.idFormation === Number(idFormation))
          ?.intitule ?? "",
      );
    } catch (err) {
      console.error("Erreur lors de la récupération :", err);
      setError("Impossible de récupérer les ressources.");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    recuperer();
  }, [idFormation]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setFormData((ancien) => ({ ...ancien, [name]: value }));
  }

  function ajouter() {
    setFormData(ressourceVide);
    setEdition("nouveau");
  }

  function modifier(r: Ressource) {
    setFormData({
      titre: r.titre,
      type: r.type || "PDF",
      url: r.url || "",
      publie: r.publie,
    });
    setEdition(r.idRessource);
  }

  function annuler() {
    setEdition(null);
    setFormData(ressourceVide);
  }

  async function enregistrer(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();

    try {
      setEnregistrement(true);
      setError("");

      const donnees = {
        idFormation: Number(idFormation),
        titre: formData.titre,
        type: formData.type,
        url: formData.url,
        publie: formData.publie,
      };

      if (edition === "nouveau") {
        await apiFetch("/admin/ressources", {
          method: "POST",
          body: JSON.stringify(donnees),
        });
      } else {
        await apiFetch(`/admin/ressources/${edition}`, {
          method: "PUT",
          body: JSON.stringify(donnees),
        });
      }

      annuler();
      await recuperer();
    } catch (err) {
      console.error("Erreur lors de l'enregistrement :", err);
      setError("Impossible d'enregistrer la ressource.");
    } finally {
      setEnregistrement(false);
    }
  }

  async function changerPublication(id: number) {
    try {
      const maj = await apiFetch<Ressource>(
        `/admin/ressources/${id}/publication`,
        { method: "PATCH" },
      );
      setRessources((anciennes) =>
        anciennes.map((r) =>
          r.idRessource === id ? { ...r, publie: maj.publie } : r,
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
      await apiFetch(`/admin/ressources/${aSupprimer.idRessource}`, {
        method: "DELETE",
      });
      setRessources((anciennes) =>
        anciennes.filter((r) => r.idRessource !== aSupprimer.idRessource),
      );
      setASupprimer(null);
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);
      setError("Impossible de supprimer cette ressource.");
      setASupprimer(null);
    }
  }

  const classeChamp =
    "w-full rounded-xl border border-uge-ink/15 bg-white px-4 py-3 text-[15px] text-uge-ink outline-none transition focus:border-uge-indigo focus:ring-4 focus:ring-uge-indigo/10";

  if (chargement) {
    return (
      <p className="py-10 text-center text-uge-ink/60">
        Chargement des ressources...
      </p>
    );
  }

  return (
    <section className="w-full">
      {/* En-tête */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight">
            Les <Surligne couleur="bg-[#a6e22e]">ressources</Surligne>
          </h2>
          <p className="mt-1 text-sm text-uge-ink/60">
            {ressources.length} ressource(s) dans ce dossier
          </p>
        </div>

        <button
          type="button"
          onClick={ajouter}
          disabled={edition !== null}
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

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Dossier */}
        <div className="relative mt-9">
          <div className="absolute -top-9 left-0 max-w-[70%] truncate rounded-t-2xl bg-uge-mist px-6 py-2 font-display text-sm font-bold">
            {nomFormation || "Formation"}
          </div>

          <div className="rounded-b-3xl rounded-tr-3xl bg-uge-mist p-6">
            {ressources.length === 0 ? (
              <div className="py-8 text-center">
                <p className="font-semibold">Ce dossier est vide.</p>
                <p className="mt-2 text-sm text-uge-ink/60">
                  Ajoute une brochure, une vidéo ou un lien utile.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {ressources.map((r) => (
                  <article
                    key={r.idRessource}
                    className={`relative rounded-2xl bg-white p-4 shadow-sm ${
                      edition === r.idRessource ? "ring-2 ring-uge-indigo" : ""
                    }`}
                  >
                    <div className="absolute right-3 top-3 flex gap-2">
                      <button
                        type="button"
                        title="Modifier"
                        onClick={() => modifier(r)}
                        className="transition hover:opacity-60"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        title="Supprimer"
                        onClick={() => setASupprimer(r)}
                        className="transition hover:opacity-60"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <span
                      className={`inline-flex rounded-xl px-3 py-2 font-display text-xl font-extrabold ${
                        FOND_RESSOURCE[r.type] ?? "bg-uge-mist"
                      }`}
                    >
                      {TYPES.find((t) => t.valeur === r.type)?.label ?? r.type}
                    </span>
                    <h3 className="mt-3 truncate text-sm font-semibold">
                      {r.titre}
                    </h3>
                    <p className="text-xs text-uge-ink/50">
                      Ajoutée le{" "}
                      {r.dateAjout
                        ? new Date(r.dateAjout).toLocaleDateString("fr-FR")
                        : "—"}
                    </p>

                    <button
                      type="button"
                      onClick={() => changerPublication(r.idRessource)}
                      title="Changer le statut de publication"
                      className={`mt-3 rounded-full px-3 py-1 text-xs font-medium ${
                        r.publie
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {r.publie ? "Publiée" : "Brouillon"}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Détails / édition */}
        <aside className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-uge-ink/5 lg:sticky lg:top-8">
          {edition === null ? (
            <p className="text-sm text-uge-ink/60">
              Sélectionne une ressource à modifier ou ajoute-en une nouvelle.
            </p>
          ) : (
            <form onSubmit={enregistrer} className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold">
                  {edition === "nouveau"
                    ? "Nouvelle ressource"
                    : "Détails de la ressource"}
                </h3>
                <button type="button" onClick={annuler} aria-label="Annuler">
                  <X size={20} />
                </button>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Titre *
                </label>
                <input
                  name="titre"
                  value={formData.titre}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className={classeChamp}
                >
                  {TYPES.map((t) => (
                    <option key={t.valeur} value={t.valeur}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Adresse (url) *
                </label>
                <input
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  placeholder="https://..."
                  required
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
                Publier cette ressource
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
          Terminer
        </button>
      </div>

      {aSupprimer && (
        <ConfirmDelete
          intitule={aSupprimer.titre}
          objet="ressource"
          onCancel={() => setASupprimer(null)}
          onConfirm={supprimer}
        />
      )}
    </section>
  );
}
