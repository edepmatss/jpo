import { useCallback, useEffect, useState, type FormEvent } from "react";
import "../styles/AdminParticipants.scss";

// ===============================
// TYPES
// ===============================

interface Participant {
  idUtilisateur: number;
  identifiant: string;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  emailVerifie: boolean;
  statutInscription: string;
  qrCodeToken: string;
  presence: boolean;
  dateScanPresence: string | null;
  centresInteret: string[];
}

interface ParticipantDetail {
  profil: Participant;
  reservations: unknown[];
}

interface ScanQrResponse {
  dejaScanne: boolean;
  message: string;
  participant: Participant;
  reservations: unknown[];
}

interface DashboardStats {
  idJpo: number | null;
  titreJpo: string;
  frequentation: {
    totalInscrits: number;
    totalPresents: number;
    totalAbsents: number;
    tauxPresencePourcent: number;
  };
}

type PresenceFilter = "all" | "present" | "absent";

// ===============================
// CONFIGURATION API
// ===============================

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

// Erreur API personnalisée : conserve le statut HTTP et les détails éventuels.
export class ApiError extends Error {
  status: number;
  details?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

// Récupère les erreurs renvoyées par l'API, même si la réponse n'est pas du JSON.
async function getApiError(response: Response): Promise<ApiError> {
  const contentType = response.headers.get("content-type") || "";
  let message = `Erreur API (${response.status}) : ${response.statusText}`;
  let details: Record<string, string> | undefined;

  if (contentType.includes("application/json")) {
    const body = await response.json().catch(() => null);

    message =
      body?.error ||
      body?.message ||
      message;

    details = body?.details;
  } else {
    const body = await response.text().catch(() => "");
    if (body) {
      message = `${message} — ${body.slice(0, 250)}`;
    }
  }

  return new ApiError(message, response.status, details);
}

// Fonction générique pour les appels au back + ajout automatique du JWT.
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  // auth_token est utilisé par le système de connexion de l'application.
  // token est gardé en fallback pour rester compatible avec l'ancienne page admin.
  const token =
    localStorage.getItem("auth_token") ||
    localStorage.getItem("token");

  const headers: HeadersInit = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw await getApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const body = await response.text().catch(() => "");
    throw new ApiError(
      `La réponse de ${endpoint} n'est pas du JSON. Vérifie l'URL appelée. ${body.slice(0, 150)}`,
      response.status,
    );
  }

  return response.json() as Promise<T>;
}

// ===============================
// COMPOSANT
// ===============================

export function AdminParticipants() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PresenceFilter>("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [selectedParticipant, setSelectedParticipant] =
    useState<ParticipantDetail | null>(null);

  const [qrToken, setQrToken] = useState("");
  const [scanMessage, setScanMessage] = useState("");
  const [scanSuccess, setScanSuccess] = useState<boolean | null>(null);

  // ===============================
  // CHARGEMENT DES PARTICIPANTS
  // ===============================

  const loadParticipants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (search.trim()) {
        params.append("q", search.trim());
      }

      if (filter === "present") {
        params.append("presence", "true");
      } else if (filter === "absent") {
        params.append("presence", "false");
      }

      const query = params.toString();

      const data = await apiFetch<Participant[]>(
        `/admin/participants${query ? `?${query}` : ""}`,
      );

      setParticipants(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les participants.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  // ===============================
  // CHARGEMENT DES STATISTIQUES
  // ===============================

  const loadStats = useCallback(async () => {
    try {
      const data = await apiFetch<DashboardStats>(
        "/admin/stats/dashboard",
      );

      setStats(data);
    } catch (err) {
      // Les statistiques ne bloquent pas l'affichage de la liste.
      console.error("Erreur statistiques :", err);
    }
  }, []);

  useEffect(() => {
    void loadParticipants();
  }, [loadParticipants]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  // ===============================
  // FICHE PARTICIPANT
  // ===============================

  const openParticipant = async (id: number) => {
    try {
      const data = await apiFetch<ParticipantDetail>(
        `/admin/participants/${id}`,
      );

      setSelectedParticipant(data);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Impossible de charger la fiche.",
      );
    }
  };

  // ===============================
  // POINTAGE MANUEL
  // ===============================

  const updatePresence = async (participant: Participant) => {
    const newPresence = !participant.presence;

    const confirmation = window.confirm(
      `Voulez-vous vraiment marquer ${participant.prenom} ${participant.nom} comme ${
        newPresence ? "présent" : "absent"
      } ?`,
    );

    if (!confirmation) return;

    try {
      setActionLoading(true);

      await apiFetch<Participant>(
        `/admin/participants/${participant.idUtilisateur}/presence`,
        {
          method: "PATCH",
          body: JSON.stringify({
            presence: newPresence,
          }),
        },
      );

      await Promise.all([loadParticipants(), loadStats()]);

      if (
        selectedParticipant?.profil.idUtilisateur ===
        participant.idUtilisateur
      ) {
        setSelectedParticipant((previous) =>
          previous
            ? {
                ...previous,
                profil: {
                  ...previous.profil,
                  presence: newPresence,
                },
              }
            : null,
        );
      }
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Erreur lors du pointage.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ===============================
  // SUPPRESSION
  // ===============================

  const deleteParticipant = async (participant: Participant) => {
    const confirmation = window.confirm(
      `Supprimer définitivement le compte de ${participant.prenom} ${participant.nom} ?`,
    );

    if (!confirmation) return;

    try {
      setActionLoading(true);

      await apiFetch<void>(
        `/admin/participants/${participant.idUtilisateur}`,
        {
          method: "DELETE",
        },
      );

      setSelectedParticipant(null);

      await Promise.all([loadParticipants(), loadStats()]);

      alert("Le participant a bien été supprimé.");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ===============================
  // SCAN QR CODE / TOKEN MANUEL
  // ===============================

  const handleScan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!qrToken.trim()) {
      setScanMessage("Veuillez saisir un token QR Code.");
      setScanSuccess(false);
      return;
    }

    try {
      setActionLoading(true);
      setScanMessage("");

      const result = await apiFetch<ScanQrResponse>(
        "/admin/participants/scan-qr",
        {
          method: "POST",
          body: JSON.stringify({
            qrCodeToken: qrToken.trim(),
          }),
        },
      );

      setScanSuccess(!result.dejaScanne);
      setScanMessage(result.message);

      if (result.participant) {
        setSelectedParticipant((previous) =>
          previous?.profil.idUtilisateur ===
          result.participant.idUtilisateur
            ? {
                ...previous,
                profil: result.participant,
                reservations: result.reservations,
              }
            : previous,
        );
      }

      setQrToken("");

      await Promise.all([loadParticipants(), loadStats()]);
    } catch (err) {
      setScanSuccess(false);
      setScanMessage(
        err instanceof Error
          ? err.message
          : "Impossible de valider ce QR Code.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ===============================
  // EXPORT CSV
  // ===============================

  const exportCSV = async () => {
    try {
      setActionLoading(true);

      const token =
        localStorage.getItem("auth_token") ||
        localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE_URL}/admin/participants/export-csv`,
        {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        },
      );

      if (!response.ok) {
        throw await getApiError(response);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "participants-jpo.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'export CSV.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // ===============================
  // OUTILS AFFICHAGE
  // ===============================

  const formatDate = (date: string | null) => {
    if (!date) return "Non renseignée";

    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  const getInitials = (participant: Participant) => {
    return `${participant.prenom?.[0] ?? ""}${participant.nom?.[0] ?? ""}`
      .toUpperCase();
  };

  // ===============================
  // RENDU
  // ===============================

  return (
    <main className="admin-participants-page">
      <div className="admin-participants-container">
        {/* HEADER */}
        <header className="admin-participants-header">
          <span className="admin-participants-eyebrow">
            ESPACE ADMINISTRATION
          </span>

          <h1>Gestion des participants</h1>

          <p>
            Consultez les inscriptions, gérez les participants et
            suivez les présences lors de votre journée portes ouvertes.
          </p>
        </header>

        {/* STATISTIQUES */}
        <section className="admin-participants-stats">
          <article className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon--total">
              <span>♧</span>
            </div>
            <div>
              <span className="admin-stat-label">Total inscrits</span>
              <strong>{stats?.frequentation.totalInscrits ?? "—"}</strong>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon--present">
              <span>✓</span>
            </div>
            <div>
              <span className="admin-stat-label">Présents</span>
              <strong>{stats?.frequentation.totalPresents ?? "—"}</strong>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon admin-stat-icon--absent">
              <span>−</span>
            </div>
            <div>
              <span className="admin-stat-label">Absents</span>
              <strong>{stats?.frequentation.totalAbsents ?? "—"}</strong>
            </div>
          </article>
        </section>

        {/* SCANNER QR */}
        <section className="admin-participants-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-participants-eyebrow">
                ACCUEIL JPO
              </span>
              <h2>Pointage des participants</h2>
            </div>

            <span className="admin-qr-icon">▦</span>
          </div>

          <div className="admin-qr-intro">
            <h3>Scanner un QR Code</h3>
            <p>
              Saisissez le token présent sur le QR Code du participant
              pour valider son arrivée.
            </p>
          </div>

          <form className="admin-qr-form" onSubmit={handleScan}>
            <input
              type="text"
              value={qrToken}
              onChange={(event) => setQrToken(event.target.value)}
              placeholder="Saisir le token QR Code..."
              aria-label="Token QR Code"
            />

            <button type="submit" disabled={actionLoading}>
              {actionLoading ? "Validation..." : "Valider la présence"}
            </button>
          </form>

          {scanMessage && (
            <div
              className={`admin-alert ${
                scanSuccess
                  ? "admin-alert--success"
                  : "admin-alert--error"
              }`}
              role="status"
            >
              {scanMessage}
            </div>
          )}
        </section>

        {/* LISTE PARTICIPANTS */}
        <section className="admin-participants-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-participants-eyebrow">
                INSCRIPTIONS
              </span>
              <h2>Liste des participants</h2>
            </div>

            <button
              type="button"
              className="admin-export-button"
              onClick={exportCSV}
              disabled={actionLoading}
            >
              ↓ Exporter CSV
            </button>
          </div>

          {/* RECHERCHE */}
          <div className="admin-participants-toolbar">
            <div className="admin-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Rechercher un nom, prénom ou email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="admin-filters">
              <button
                type="button"
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                Tous
              </button>

              <button
                type="button"
                className={filter === "present" ? "active" : ""}
                onClick={() => setFilter("present")}
              >
                Présents
              </button>

              <button
                type="button"
                className={filter === "absent" ? "active" : ""}
                onClick={() => setFilter("absent")}
              >
                Absents
              </button>
            </div>
          </div>

          {error && (
            <div className="admin-alert admin-alert--error">
              {error}
              <button type="button" onClick={loadParticipants}>
                Réessayer
              </button>
            </div>
          )}

          {/* TABLEAU */}
          {loading ? (
            <div className="admin-loading">
              Chargement des participants...
            </div>
          ) : participants.length === 0 ? (
            <div className="admin-empty">
              <span>♧</span>
              <h3>Aucun participant trouvé</h3>
              <p>
                Aucun résultat ne correspond à votre recherche.
              </p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-participants-table">
                <thead>
                  <tr>
                    <th>Participant</th>
                    <th>Email</th>
                    <th>Statut</th>
                    <th>Date de pointage</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {participants.map((participant) => (
                    <tr key={participant.idUtilisateur}>
                      <td>
                        <div className="admin-table-user">
                          <div className="admin-avatar">
                            {getInitials(participant)}
                          </div>

                          <div>
                            <strong>
                              {participant.prenom} {participant.nom}
                            </strong>
                            <span>{participant.identifiant}</span>
                          </div>
                        </div>
                      </td>

                      <td className="admin-table-email">
                        {participant.email}
                      </td>

                      <td>
                        <span
                          className={`admin-status ${
                            participant.presence
                              ? "admin-status--present"
                              : "admin-status--absent"
                          }`}
                        >
                          {participant.presence ? "Présent" : "Absent"}
                        </span>
                      </td>

                      <td className="admin-table-date">
                        {formatDate(participant.dateScanPresence)}
                      </td>

                      <td>
                        <div className="admin-table-actions">
                          <button
                            type="button"
                            className="admin-action-button"
                            title="Voir la fiche"
                            onClick={() =>
                              openParticipant(participant.idUtilisateur)
                            }
                          >
                            Voir
                          </button>

                          <button
                            type="button"
                            className={`admin-action-button ${
                              participant.presence
                                ? "admin-action-button--absent"
                                : "admin-action-button--present"
                            }`}
                            disabled={actionLoading}
                            onClick={() => updatePresence(participant)}
                          >
                            {participant.presence ? "Absent" : "Pointer"}
                          </button>

                          <button
                            type="button"
                            className="admin-delete-button"
                            title="Supprimer"
                            disabled={actionLoading}
                            onClick={() => deleteParticipant(participant)}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-table-footer">
            {participants.length} participant(s) affiché(s)
          </div>
        </section>

        {/* FICHE DETAILLEE */}
        {selectedParticipant && (
          <div
            className="admin-modal-overlay"
            onClick={() => setSelectedParticipant(null)}
          >
            <section
              className="admin-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-modal-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="admin-modal-header">
                <div>
                  <span className="admin-participants-eyebrow">
                    FICHE PARTICIPANT
                  </span>
                  <h2 id="admin-modal-title">
                    {selectedParticipant.profil.prenom}{" "}
                    {selectedParticipant.profil.nom}
                  </h2>
                </div>

                <button
                  type="button"
                  className="admin-modal-close"
                  onClick={() => setSelectedParticipant(null)}
                  aria-label="Fermer"
                >
                  ×
                </button>
              </div>

              <div className="admin-detail-avatar">
                {getInitials(selectedParticipant.profil)}
              </div>

              <div className="admin-detail-grid">
                <div>
                  <span>Email</span>
                  <strong>{selectedParticipant.profil.email}</strong>
                </div>

                <div>
                  <span>Identifiant</span>
                  <strong>{selectedParticipant.profil.identifiant}</strong>
                </div>

                <div>
                  <span>Statut d'inscription</span>
                  <strong>
                    {selectedParticipant.profil.statutInscription}
                  </strong>
                </div>

                <div>
                  <span>Email vérifié</span>
                  <strong>
                    {selectedParticipant.profil.emailVerifie ? "Oui" : "Non"}
                  </strong>
                </div>

                <div>
                  <span>Présence</span>
                  <strong>
                    {selectedParticipant.profil.presence ? "Présent" : "Absent"}
                  </strong>
                </div>

                <div>
                  <span>Date de pointage</span>
                  <strong>
                    {formatDate(selectedParticipant.profil.dateScanPresence)}
                  </strong>
                </div>
              </div>

              <div className="admin-detail-interests">
                <h3>Centres d'intérêt</h3>

                {selectedParticipant.profil.centresInteret.length > 0 ? (
                  <div className="admin-interest-list">
                    {selectedParticipant.profil.centresInteret.map(
                      (interest, index) => (
                        <span key={index}>{interest}</span>
                      ),
                    )}
                  </div>
                ) : (
                  <p>Aucun centre d'intérêt renseigné.</p>
                )}
              </div>

              <div className="admin-detail-reservations">
                <h3>Réservations</h3>
                <p>
                  {selectedParticipant.reservations?.length ?? 0} réservation(s)
                  associée(s) à ce participant.
                </p>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-modal-presence"
                  disabled={actionLoading}
                  onClick={() => updatePresence(selectedParticipant.profil)}
                >
                  {selectedParticipant.profil.presence
                    ? "Marquer absent"
                    : "Marquer présent"}
                </button>

                <button
                  type="button"
                  className="admin-modal-delete"
                  disabled={actionLoading}
                  onClick={() => deleteParticipant(selectedParticipant.profil)}
                >
                  Supprimer le compte
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminParticipants;
