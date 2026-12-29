import { useEffect, useState, type FormEvent } from "react";

import {
  getJpos,
  getSalles,
  getEvenements,
  createEvenement,
  updateEvenement,
  deleteEvenement,
  publierEvenement,
  createCreneau,
  updateCreneau,
  deleteCreneau,
  createSalle,
  updateSalle,
  deleteSalle,
  type Jpo,
  type Salle,
  type Evenement,
  type Creneau,
  type EvenementRequest,
  type CreneauRequest,
  type SalleRequest,
  type TypeEvenement,
} from "../services/adminProgramme";


type Onglet = "evenements" | "planning" | "salles";

const TYPES: { value: TypeEvenement; label: string }[] = [
  { value: "CONFERENCE", label: "Conférence" },
  { value: "ATELIER", label: "Atelier" },
  { value: "JEU_INTEGRATION", label: "Jeu d'intégration" },
];

const labelType = (type: TypeEvenement) =>
  TYPES.find((t) => t.value === type)?.label ?? type;

const heure = (value: string) => value.slice(0, 5);

const dateFr = (value: string) => {
  const [annee, mois, jour] = value.split("-");
  return `${jour}/${mois}/${annee}`;
};

const erreurTexte = (e: unknown) =>
  e instanceof Error ? e.message : "Une erreur est survenue.";

const nouvelEvenement = (idJpo: number): EvenementRequest => ({
  titre: "",
  description: "",
  type: "CONFERENCE",
  intervenant: "",
  publie: false,
  idSalle: null,
  idJpo,
});

const nouveauCreneau = (): CreneauRequest => ({
  libelle: "",
  heureDebut: "",
  heureFin: "",
  capaciteMax: 10,
  actif: true,
});

const nouvelleSalle = (): SalleRequest => ({
  nom: "",
  description: "",
  etage: "",
  active: true,
});

export function AdminProgramme() {
  const [onglet, setOnglet] = useState<Onglet>("evenements");

  const [jpos, setJpos] = useState<Jpo[]>([]);
  const [idJpo, setIdJpo] = useState<number>(0);
  const [salles, setSalles] = useState<Salle[]>([]);
  const [events, setEvents] = useState<Evenement[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [recherche, setRecherche] = useState("");
  const [filtreType, setFiltreType] = useState("");

  // Formulaire événement
  const [eventForm, setEventForm] =
    useState<EvenementRequest | null>(null);

  const [editEventId, setEditEventId] =
    useState<number | null>(null);

  // Formulaire créneau
  const [creneauForm, setCreneauForm] =
    useState<CreneauRequest | null>(null);

  const [parentEvent, setParentEvent] =
    useState<Evenement | null>(null);

  const [editCreneauId, setEditCreneauId] =
    useState<number | null>(null);

  // Formulaire salle
  const [salleForm, setSalleForm] =
    useState<SalleRequest | null>(null);

  const [editSalleId, setEditSalleId] =
    useState<number | null>(null);

  // ================= CHARGEMENT =================

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const [listeJpos, listeSalles] = await Promise.all([
          getJpos(),
          getSalles(),
        ]);

        if (cancelled) return;

        setJpos(listeJpos);
        setSalles(listeSalles);

        if (listeJpos.length > 0) {
          setIdJpo(listeJpos[0].idJpo);
        } else {
          setLoading(false);
          setMessage({
            type: "err",
            text: "Aucune JPO n'est configurée.",
          });
        }
      } catch (e) {
        if (!cancelled) {
          setMessage({ type: "err", text: erreurTexte(e) });
          setLoading(false);
        }
      }
    }

    void init();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!idJpo) return;

    let cancelled = false;

    setLoading(true);

    getEvenements(idJpo)
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setMessage({ type: "err", text: erreurTexte(e) });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idJpo]);

  async function actualiser() {
    const [listeEvents, listeSalles] = await Promise.all([
      getEvenements(idJpo || undefined),
      getSalles(),
    ]);

    setEvents(listeEvents);
    setSalles(listeSalles);
  }

  async function executer(
    action: () => Promise<unknown>,
    succes: string
  ) {
    setBusy(true);
    setMessage(null);

    try {
      await action();
      await actualiser();
      setMessage({ type: "ok", text: succes });
    } catch (e) {
      setMessage({ type: "err", text: erreurTexte(e) });
    } finally {
      setBusy(false);
    }
  }

  // ================= ÉVÉNEMENTS =================

  function ouvrirCreation() {
    setMessage(null);
    setEditEventId(null);
    setEventForm(nouvelEvenement(idJpo));
  }

  function ouvrirModification(ev: Evenement) {
    setMessage(null);
    setEditEventId(ev.idEvenement);

    setEventForm({
      titre: ev.titre,
      description: ev.description ?? "",
      type: ev.type,
      intervenant: ev.intervenant ?? "",
      publie: ev.publie,
      idSalle: ev.idSalle,
      idJpo: ev.idJpo,
    });
  }

  async function sauvegarderEvenement(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    if (!eventForm) return;

    const data = {
      ...eventForm,
      titre: eventForm.titre.trim(),
    };

    await executer(async () => {
      if (editEventId !== null) {
        await updateEvenement(editEventId, data);
      } else {
        await createEvenement(data);
      }

      setEventForm(null);
      setEditEventId(null);
    }, "Événement enregistré.");
  }

  async function supprimerEvenement(ev: Evenement) {
    if (!window.confirm(`Supprimer « ${ev.titre} » ?`)) return;

    await executer(
      () => deleteEvenement(ev.idEvenement),
      "Événement supprimé."
    );
  }

  async function changerPublication(ev: Evenement) {
    await executer(
      () => publierEvenement(ev.idEvenement, !ev.publie),
      ev.publie ? "Événement dépublié." : "Événement publié."
    );
  }

  // ================= CRÉNEAUX =================

  function ouvrirCreneau(ev: Evenement, c?: Creneau) {
    setMessage(null);
    setParentEvent(ev);
    setEditCreneauId(c?.idCreneau ?? null);

    setCreneauForm(
      c
        ? {
            libelle: c.libelle ?? "",
            heureDebut: heure(c.heureDebut),
            heureFin: heure(c.heureFin),
            capaciteMax: c.capaciteMax,
            actif: c.actif,
          }
        : nouveauCreneau()
    );
  }

  async function sauvegarderCreneau(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!creneauForm || !parentEvent) return;

    if (creneauForm.heureFin <= creneauForm.heureDebut) {
      setMessage({
        type: "err",
        text: "L'heure de fin doit être après l'heure de début.",
      });
      return;
    }

    const data: CreneauRequest = {
      ...creneauForm,
      capaciteMax:
        parentEvent.type === "CONFERENCE"
          ? null
          : creneauForm.capaciteMax ?? 10,
    };

    await executer(async () => {
      if (editCreneauId !== null) {
        await updateCreneau(editCreneauId, data);
      } else {
        await createCreneau(parentEvent.idEvenement, data);
      }

      setCreneauForm(null);
      setParentEvent(null);
      setEditCreneauId(null);
    }, "Créneau enregistré.");
  }

  async function supprimerCreneau(c: Creneau) {
    if (!window.confirm("Supprimer ce créneau ?")) return;

    await executer(
      () => deleteCreneau(c.idCreneau),
      "Créneau supprimé."
    );
  }

  // ================= SALLES =================

  function ouvrirSalle(s?: Salle) {
    setMessage(null);
    setEditSalleId(s?.idSalle ?? null);

    setSalleForm(
      s
        ? {
            nom: s.nom,
            description: s.description ?? "",
            etage: s.etage ?? "",
            active: s.active,
          }
        : nouvelleSalle()
    );
  }

  async function sauvegarderSalle(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    if (!salleForm) return;

    await executer(async () => {
      if (editSalleId !== null) {
        await updateSalle(editSalleId, salleForm);
      } else {
        await createSalle(salleForm);
      }

      setSalleForm(null);
      setEditSalleId(null);
    }, "Salle enregistrée.");
  }

  async function supprimerSalle(s: Salle) {
    if (!window.confirm(`Supprimer la salle « ${s.nom} » ?`)) {
      return;
    }

    await executer(
      () => deleteSalle(s.idSalle),
      "Salle supprimée."
    );
  }

  // ================= PLANNING =================

  const planning = events
    .flatMap((ev) =>
      ev.creneaux.map((c) => ({ ev, c }))
    )
    .sort((a, b) =>
      a.c.heureDebut.localeCompare(b.c.heureDebut)
    );

  const conflits: string[] = [];

  for (let i = 0; i < planning.length; i++) {
    for (let j = i + 1; j < planning.length; j++) {
      const a = planning[i];
      const b = planning[j];

      if (!a.c.actif || !b.c.actif) continue;
      if (a.ev.idJpo !== b.ev.idJpo) continue;

      const chevauchement =
        a.c.heureDebut < b.c.heureFin &&
        b.c.heureDebut < a.c.heureFin;

      if (!chevauchement) continue;

      const memeSalle =
        a.ev.idSalle !== null &&
        a.ev.idSalle === b.ev.idSalle;

      if (memeSalle) {
        conflits.push(
          `${a.ev.titre} et ${b.ev.titre} : ` +
          `salle ${a.ev.salleNom} occupée sur des horaires communs.`
        );
      }

      if (
        a.ev.idEvenement !== b.ev.idEvenement &&
        a.ev.intervenant?.trim() &&
        a.ev.intervenant.trim().toLowerCase() ===
          b.ev.intervenant?.trim().toLowerCase()
      ) {
        conflits.push(
          `Intervenant ${a.ev.intervenant} : ` +
          `${a.ev.titre} et ${b.ev.titre} se chevauchent.`
        );
      }
    }
  }

  const eventsFiltres = events.filter((ev) => {
    const texte = [
      ev.titre,
      ev.intervenant ?? "",
      ev.salleNom ?? "",
    ].join(" ").toLowerCase();

    return (
      texte.includes(recherche.toLowerCase()) &&
      (!filtreType || ev.type === filtreType)
    );
  });

  const jpoCourante = jpos.find((j) => j.idJpo === idJpo);

  function changerOnglet(next: Onglet) {
    setOnglet(next);
    setEventForm(null);
    setCreneauForm(null);
    setSalleForm(null);
    setMessage(null);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-uge-ink">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-3xl font-bold text-uge-ink">Gestion du programme</h1>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 [&_select]:mt-2 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:p-2">
          <div>
            <label htmlFor="jpo-select">JPO sélectionnée</label>
            <select
              id="jpo-select"
              value={idJpo}
              onChange={(e) => {
                setIdJpo(Number(e.target.value));
                setEventForm(null);
                setCreneauForm(null);
                setMessage(null);
              }}
            >
              {!idJpo && <option value={0}>Sélectionner</option>}
              {jpos.map((j) => (
                <option key={j.idJpo} value={j.idJpo}>
                  {j.titre} — {dateFr(j.dateJpo)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <nav className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-3">
          {([
            ["evenements", "Événements"],
            ["planning", "Planning"],
            ["salles", "Salles"],
          ] as [Onglet, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={onglet === id
                ? "rounded-lg bg-uge-indigo px-4 py-2 font-medium text-white"
                : "rounded-lg px-4 py-2 font-medium hover:bg-gray-100"}
              onClick={() => changerOnglet(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {message && (
          <div className={message.type === "ok"
            ? "mb-4 rounded-lg bg-green-50 p-3 text-green-800"
            : "mb-4 rounded-lg bg-red-50 p-3 text-red-800"} role="alert">
            {message.text}
          </div>
        )}

        {loading ? (
          <p>Chargement du programme…</p>
        ) : (
          <>
            {/* ========== ÉVÉNEMENTS ========== */}

            {onglet === "evenements" && (
              <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="mb-3 text-xl font-bold text-uge-ink">Conférences et ateliers</h2>

                  <button
                    className="rounded-lg bg-uge-indigo px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
                    disabled={!idJpo || busy}
                    onClick={ouvrirCreation}
                  >
                    + Ajouter un événement
                  </button>
                </div>

                <div className="mb-5 flex flex-wrap gap-3 [&_input]:rounded-lg [&_input]:border [&_input]:border-gray-300 [&_input]:p-2 [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:p-2">
                  <input
                    placeholder="Rechercher un événement…"
                    value={recherche}
                    onChange={(e) => setRecherche(e.target.value)}
                  />

                  <select
                    value={filtreType}
                    onChange={(e) => setFiltreType(e.target.value)}
                  >
                    <option value="">Tous les types</option>
                    {TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {eventForm && (
                  <form
                    className="mb-6 space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 [&_label]:block [&_label]:font-medium [&_input:not([type=checkbox])]:mt-1 [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:rounded-lg [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-gray-300 [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-2 [&_textarea]:mt-1 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:bg-white [&_textarea]:p-2 [&_select]:mt-1 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:bg-white [&_select]:p-2"
                    onSubmit={sauvegarderEvenement}
                  >
                    <h3 className="mb-2 text-lg font-semibold">
                      {editEventId !== null
                        ? "Modifier l'événement"
                        : "Nouvel événement"}
                    </h3>

                    <label>
                      Titre
                      <input
                        required
                        maxLength={150}
                        value={eventForm.titre}
                        onChange={(e) =>
                          setEventForm({
                            ...eventForm,
                            titre: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Description
                      <textarea
                        value={eventForm.description}
                        onChange={(e) =>
                          setEventForm({
                            ...eventForm,
                            description: e.target.value,
                          })
                        }
                      />
                    </label>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <label>
                        Type
                        <select
                          value={eventForm.type}
                          onChange={(e) =>
                            setEventForm({
                              ...eventForm,
                              type: e.target.value as TypeEvenement,
                            })
                          }
                        >
                          {TYPES.map((t) => (
                            <option key={t.value} value={t.value}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        Salle
                        <select
                          value={eventForm.idSalle ?? ""}
                          onChange={(e) =>
                            setEventForm({
                              ...eventForm,
                              idSalle: e.target.value
                                ? Number(e.target.value)
                                : null,
                            })
                          }
                        >
                          <option value="">Aucune salle</option>
                          {salles
                            .filter(
                              (s) =>
                                s.active ||
                                s.idSalle === eventForm.idSalle
                            )
                            .map((s) => (
                              <option
                                key={s.idSalle}
                                value={s.idSalle}
                              >
                                {s.nom} {s.etage ? `- ${s.etage}` : ""}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>

                    <label>
                      Intervenant
                      <input
                        maxLength={150}
                        value={eventForm.intervenant}
                        onChange={(e) =>
                          setEventForm({
                            ...eventForm,
                            intervenant: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={eventForm.publie}
                        onChange={(e) =>
                          setEventForm({
                            ...eventForm,
                            publie: e.target.checked,
                          })
                        }
                      />
                      Publier l'événement
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        className="rounded-lg bg-uge-indigo px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
                        disabled={busy}
                        type="submit"
                      >
                        Enregistrer
                      </button>

                      <button
                        type="button"
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                        onClick={() => setEventForm(null)}
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                )}

                {eventsFiltres.length === 0 ? (
                  <p>Aucun événement trouvé.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm [&_th]:bg-gray-100 [&_th]:p-3 [&_td]:border-b [&_td]:border-gray-200 [&_td]:p-3">
                      <thead>
                        <tr>
                          <th>Événement</th>
                          <th>Type</th>
                          <th>Salle</th>
                          <th>Intervenant</th>
                          <th>Statut</th>
                          <th>Actions</th>
                        </tr>
                      </thead>

                      <tbody>
                        {eventsFiltres.map((ev) => (
                          <tr key={ev.idEvenement}>
                            <td>
                              <strong>{ev.titre}</strong>
                              <small>
                                {ev.creneaux.length} créneau(x)
                              </small>
                            </td>

                            <td>{labelType(ev.type)}</td>
                            <td>{ev.salleNom ?? "Non définie"}</td>
                            <td>{ev.intervenant || "—"}</td>

                            <td>
                              <span
                                className={ev.publie
                                  ? "rounded-full bg-green-100 px-2 py-1 text-xs text-green-800"
                                  : "rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700"}
                              >
                                {ev.publie ? "Publié" : "Brouillon"}
                              </span>
                            </td>

                            <td>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                  disabled={busy}
                                  onClick={() => ouvrirModification(ev)}
                                >
                                  Modifier
                                </button>

                                <button
                                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                  disabled={busy}
                                  onClick={() => ouvrirCreneau(ev)}
                                >
                                  + Créneau
                                </button>

                                <button
                                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                  disabled={busy}
                                  onClick={() =>
                                    void changerPublication(ev)
                                  }
                                >
                                  {ev.publie
                                    ? "Dépublier"
                                    : "Publier"}
                                </button>

                                <button
                                  className="rounded-lg border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50 disabled:opacity-50"
                                  disabled={busy}
                                  onClick={() =>
                                    void supprimerEvenement(ev)
                                  }
                                >
                                  Supprimer
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* ========== PLANNING ========== */}

            {onglet === "planning" && (
              <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="mb-3 text-xl font-bold text-uge-ink">Planning de la JPO</h2>

                {jpoCourante && (
                  <p>
                    {dateFr(jpoCourante.dateJpo)} ·{" "}
                    {heure(jpoCourante.heureDebut)} –{" "}
                    {heure(jpoCourante.heureFin)}
                  </p>
                )}

                {conflits.length > 0 && (
                  <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-800">
                    <strong>Conflits détectés</strong>
                    <ul>
                      {conflits.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {planning.length === 0 ? (
                  <p>Aucun créneau enregistré.</p>
                ) : (
                  <div className="space-y-3">
                    {planning.map(({ ev, c }) => (
                      <article
                        key={c.idCreneau}
                        className={`flex flex-wrap items-start gap-4 rounded-xl border border-gray-200 p-4 ${!c.actif ? "opacity-60" : ""}`}
                      >
                        <div className="font-semibold text-uge-indigo">
                          {heure(c.heureDebut)} – {heure(c.heureFin)}
                        </div>

                        <div className="flex-1">
                          <h3 className="mb-2 text-lg font-semibold">{ev.titre}</h3>
                          <p>
                            {labelType(ev.type)} ·{" "}
                            {ev.salleNom ?? "Sans salle"}
                          </p>
                          <p>
                            Intervenant : {ev.intervenant || "—"}
                          </p>
                          <p>
                            Capacité :{" "}
                            {c.capaciteMax === null
                              ? "Illimitée"
                              : `${c.placesPrises}/${c.capaciteMax} places prises`}
                          </p>

                          {c.libelle && <p>{c.libelle}</p>}
                          {!c.actif && <small>Créneau inactif</small>}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                            disabled={busy}
                            onClick={() => ouvrirCreneau(ev, c)}
                          >
                            Modifier
                          </button>

                          <button
                            className="rounded-lg border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50 disabled:opacity-50"
                            disabled={busy}
                            onClick={() => void supprimerCreneau(c)}
                          >
                            Supprimer
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ========== SALLES ========== */}

            {onglet === "salles" && (
              <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <h2 className="mb-3 text-xl font-bold text-uge-ink">Gestion des salles</h2>

                  <button
                    className="rounded-lg bg-uge-indigo px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
                    disabled={busy}
                    onClick={() => ouvrirSalle()}
                  >
                    + Ajouter une salle
                  </button>
                </div>

                {salleForm && (
                  <form
                    className="mb-6 space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 [&_label]:block [&_label]:font-medium [&_input:not([type=checkbox])]:mt-1 [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:rounded-lg [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-gray-300 [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-2 [&_textarea]:mt-1 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:bg-white [&_textarea]:p-2 [&_select]:mt-1 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:bg-white [&_select]:p-2"
                    onSubmit={sauvegarderSalle}
                  >
                    <h3 className="mb-2 text-lg font-semibold">
                      {editSalleId !== null
                        ? "Modifier la salle"
                        : "Nouvelle salle"}
                    </h3>

                    <label>
                      Nom
                      <input
                        required
                        maxLength={100}
                        value={salleForm.nom}
                        onChange={(e) =>
                          setSalleForm({
                            ...salleForm,
                            nom: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Étage
                      <input
                        maxLength={50}
                        value={salleForm.etage}
                        onChange={(e) =>
                          setSalleForm({
                            ...salleForm,
                            etage: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Description
                      <textarea
                        value={salleForm.description}
                        onChange={(e) =>
                          setSalleForm({
                            ...salleForm,
                            description: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={salleForm.active}
                        onChange={(e) =>
                          setSalleForm({
                            ...salleForm,
                            active: e.target.checked,
                          })
                        }
                      />
                      Salle active
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        className="rounded-lg bg-uge-indigo px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
                        disabled={busy}
                      >
                        Enregistrer
                      </button>

                      <button
                        type="button"
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                        onClick={() => setSalleForm(null)}
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm [&_th]:bg-gray-100 [&_th]:p-3 [&_td]:border-b [&_td]:border-gray-200 [&_td]:p-3">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Étage</th>
                        <th>Description</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {salles.map((s) => (
                        <tr key={s.idSalle}>
                          <td>{s.nom}</td>
                          <td>{s.etage || "—"}</td>
                          <td>{s.description || "—"}</td>
                          <td>{s.active ? "Active" : "Inactive"}</td>
                          <td>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                                disabled={busy}
                                onClick={() => ouvrirSalle(s)}
                              >
                                Modifier
                              </button>

                              <button
                                className="rounded-lg border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50 disabled:opacity-50"
                                disabled={busy}
                                onClick={() => void supprimerSalle(s)}
                              >
                                Supprimer
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}

        {/* ========== FORMULAIRE CRÉNEAU ========== */}

        {creneauForm && parentEvent && (
          <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <form
              className="mb-6 space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 [&_label]:block [&_label]:font-medium [&_input:not([type=checkbox])]:mt-1 [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:rounded-lg [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-gray-300 [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-2 [&_textarea]:mt-1 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-gray-300 [&_textarea]:bg-white [&_textarea]:p-2 [&_select]:mt-1 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-gray-300 [&_select]:bg-white [&_select]:p-2"
              onSubmit={sauvegarderCreneau}
            >
              <h2 className="mb-3 text-xl font-bold text-uge-ink">
                {editCreneauId !== null
                  ? "Modifier le créneau"
                  : "Ajouter un créneau"}
              </h2>

              <p>Événement : {parentEvent.titre}</p>

              <label>
                Libellé
                <input
                  maxLength={100}
                  value={creneauForm.libelle}
                  onChange={(e) =>
                    setCreneauForm({
                      ...creneauForm,
                      libelle: e.target.value,
                    })
                  }
                />
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label>
                  Heure de début
                  <input
                    type="time"
                    required
                    value={creneauForm.heureDebut}
                    onChange={(e) =>
                      setCreneauForm({
                        ...creneauForm,
                        heureDebut: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Heure de fin
                  <input
                    type="time"
                    required
                    value={creneauForm.heureFin}
                    onChange={(e) =>
                      setCreneauForm({
                        ...creneauForm,
                        heureFin: e.target.value,
                      })
                    }
                  />
                </label>
              </div>

              {parentEvent.type === "CONFERENCE" ? (
                <p>Capacité : illimitée</p>
              ) : (
                <label>
                  Capacité maximale
                  <input
                    type="number"
                    min={1}
                    required
                    value={creneauForm.capaciteMax ?? 10}
                    onChange={(e) =>
                      setCreneauForm({
                        ...creneauForm,
                        capaciteMax: Number(e.target.value),
                      })
                    }
                  />
                </label>
              )}

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={creneauForm.actif}
                  onChange={(e) =>
                    setCreneauForm({
                      ...creneauForm,
                      actif: e.target.checked,
                    })
                  }
                />
                Créneau actif
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="rounded-lg bg-uge-indigo px-4 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
                  disabled={busy}
                >
                  Enregistrer
                </button>

                <button
                  type="button"
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-100 disabled:opacity-50"
                  onClick={() => {
                    setCreneauForm(null);
                    setParentEvent(null);
                  }}
                >
                  Annuler
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminProgramme;