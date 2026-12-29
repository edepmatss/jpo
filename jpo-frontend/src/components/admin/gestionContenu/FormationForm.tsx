import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "../../../services/api";

type Formation = {
  idFormation?: number;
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

const formationVide: Formation = {
  intitule: "",
  description: "",
  objectifs: "",
  competences: "",
  duree: "",
  conditionsAdmission: "",
  debouches: "",
  poursuiteEtudes: "",
  publie: false,
};

export default function FormationForm({
  onNext,
  onBack,
  idFormation,
}: {
  onNext: (id: number) => void;
  onBack: () => void;
  idFormation?: number | string;
}) {
  const [formation, setFormation] = useState<Formation>(formationVide);
  const [chargement, setChargement] = useState(false);
  const [chargementInitial, setChargementInitial] = useState(!!idFormation);
  const [message, setMessage] = useState("");

  const modeModification = idFormation !== undefined && idFormation !== "";

  // Récupération de la formation si un ID est fourni
  useEffect(() => {
    if (!modeModification) {
      setFormation(formationVide);
      setChargementInitial(false);
      return;
    }

    async function recupererFormation() {
      try {
        setChargementInitial(true);

        // On récupère la liste puis on retrouve la formation par son ID
        const formations = await apiFetch<Formation[]>("/admin/formations", {
          method: "GET",
        });

        const formationTrouvee = formations.find(
          (f) => String(f.idFormation) === String(idFormation),
        );

        if (formationTrouvee) {
          setFormation(formationTrouvee);
        } else {
          setMessage("Formation introuvable.");
        }
      } catch (error) {
        console.error(error);
        setMessage("Impossible de récupérer la formation.");
      } finally {
        setChargementInitial(false);
      }
    }

    recupererFormation();
  }, [idFormation, modeModification]);

  // Mise à jour des champs
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;

    setFormation((ancienneFormation) => ({
      ...ancienneFormation,
      [name]: value,
    }));
  }

  // Création ou modification
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setChargement(true);
    setMessage("");
    const bouton = (e.nativeEvent as SubmitEvent)
    .submitter as HTMLButtonElement | null;

    try {
      const url = modeModification
        ? `/admin/formations/${idFormation}`
        : "/admin/formations";

      const resultat = await apiFetch<Formation>(url, {
        method: modeModification ? "PUT" : "POST",
        body: JSON.stringify({
          intitule: formation.intitule,
          description: formation.description,
          objectifs: formation.objectifs,
          competences: formation.competences,
          duree: formation.duree,
          conditionsAdmission: formation.conditionsAdmission,
          debouches: formation.debouches,
          poursuiteEtudes: formation.poursuiteEtudes,
          publie: formation.publie,
        }),
      });

      // récupèration idFormation
      const nouvelId = resultat.idFormation ?? Number(idFormation);

      if (!nouvelId) {
        throw new Error("L'identifiant de la formation est introuvable.");
      }

      setMessage(
        modeModification
          ? "Formation modifiée avec succès !"
          : "Formation créée avec succès !",
      );

      if (bouton?.value === "parcours") {
            // On passe aux parcours avec l'ID de la formation
            onNext(nouvelId);
        } else {
            // On revient à la liste des formations
            setFormation(formationVide);
            onBack();
        }

    } catch (error) {
      console.error(error);
      setMessage("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setChargement(false);
    }
  }

  // Classes communes aux champs
  const classeChamp =
    "w-full rounded-xl border border-uge-ink/15 bg-white px-4 py-3 text-[15px] text-uge-ink outline-none transition focus:border-uge-indigo focus:ring-4 focus:ring-uge-indigo/10";

  if (chargementInitial) {
    return (
      <div className="py-12 text-center text-uge-ink/60">
        Chargement de la formation...
      </div>
    );
  }

  return (
    <section className="relative min-h-screen px-6 py-10">
      <div className="mx-auto w-[80%] max-w-7xl">
        {/* En-tête */}
        <div className="mb-10">
          <p className="mt-5 border-b border-uge-ink/20 pb-3 text-xl font-semibold">
            {modeModification
              ? "Modifier une formation"
              : "Créer une formation"}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_0.8fr]">
            {/* Formulaire */}
            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Titre de la formation *
                </label>
                <input
                  type="text"
                  name="intitule"
                  value={formation.intitule}
                  onChange={handleChange}
                  placeholder="Entrez l'intitulé de la formation"
                  required
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formation.description}
                  onChange={handleChange}
                  placeholder="Présentez la formation et son contenu..."
                  required
                  rows={2}
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Objectifs de la formation *
                </label>
                <textarea
                  name="objectifs"
                  value={formation.objectifs}
                  onChange={handleChange}
                  placeholder="Quels sont les objectifs pédagogiques ?"
                  required
                  rows={2}
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Compétences développées *
                </label>
                <textarea
                  name="competences"
                  value={formation.competences}
                  onChange={handleChange}
                  placeholder="Quelles compétences seront acquises ?"
                  required
                  rows={3}
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Durée de la formation (en années)*
                </label>
                <input
                  type="text"
                  name="duree"
                  value={formation.duree}
                  onChange={handleChange}
                  required
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Conditions d'admission *
                </label>
                <textarea
                  name="conditionsAdmission"
                  value={formation.conditionsAdmission}
                  onChange={handleChange}
                  placeholder="Quels sont les prérequis pour intégrer la formation ?"
                  required
                  rows={3}
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Débouchés professionnels *
                </label>
                <textarea
                  name="debouches"
                  value={formation.debouches}
                  onChange={handleChange}
                  placeholder="Quels métiers après cette formation ?"
                  required
                  rows={3}
                  className={classeChamp}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Poursuite d'études *
                </label>
                <textarea
                  name="poursuiteEtudes"
                  value={formation.poursuiteEtudes}
                  onChange={handleChange}
                  placeholder="Quelles possibilités après le diplôme ?"
                  required
                  rows={3}
                  className={classeChamp}
                />
              </div>
            </div>

            {/* Aperçu */}
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <p className="mb-3 text-sm font-semibold">
                Aperçu de la formation
              </p>

              <div className="rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgba(20,18,46,0.25)] ring-1 ring-uge-ink/5">
                <div className="mb-5 flex h-44 items-center justify-center rounded-2xl bg-uge-mist text-sm text-uge-ink/50">
                  Aperçu du visuel
                </div>

                <p className="text-xs font-semibold uppercase tracking-wider text-uge-ink/50">
                  Formation
                </p>

                <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em]">
                  {formation.intitule || "Titre de la formation"}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-uge-ink/70">
                  {formation.description ||
                    "La description de votre formation apparaîtra ici."}
                </p>
              </div>

              {/* Publication */}
              <div className="mt-7 rounded-2xl bg-white p-5 ring-1 ring-uge-ink/5">
                <p className="mb-4 font-semibold">Statut de publication</p>

                <label className="flex cursor-pointer items-center justify-between">
                  <span className="text-sm text-uge-ink/70">Publié</span>

                  <input
                    type="checkbox"
                    checked={formation.publie}
                    onChange={(e) =>
                      setFormation({
                        ...formation,
                        publie: e.target.checked,
                      })
                    }
                    className="h-5 w-5 accent-uge-indigo"
                  />
                </label>
              </div>
            </aside>
          </div>

          {/* Message */}
          {message && (
            <p role="status" className="mt-6 text-sm text-uge-ink/70">
              {message}
            </p>
          )}

          {/* Actions */}
          <div className="mt-10 flex justify-end gap-4 border-t border-uge-ink/15 pt-6">
            {/* on intervient que sur la formation */}
            <button
              type="submit"
              value="liste"
              disabled={chargement}
              className="rounded-full bg-uge-indigo px-8 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {chargement
                ? "Enregistrement..."
                  : "Enregistrer la formation"}
            </button>

    {/* on intervient sur tout */}
            <button
              type="submit"
              value="parcours"
              className="rounded-full border border-uge-ink/20 px-6 py-3 text-sm font-semibold transition hover:bg-white"
            >
              {chargement
                ? "Enregistrement..." 
                : modeModification
                    ? "Modifier les parcours →"
                : "Ajouter des parcours →"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
