import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  getMe,
  updateMe,
  changePassword,
  deleteMe,
  type UserProfile,
  type ReservationSummary,
  type ProfilPayload,
} from "../services/participant";

import "../styles/EspaceParticipant.scss";

const INTERETS = [
  "Jeux vidéo & Game Design",
  "Développement Web",
  "3D & Réalité Virtuelle",
  "Design UI/UX",
];

// Correspondance entre les centres d'intérêt affichés et leurs IDs en base.
// À adapter aux véritables IDs de la bd
const INTERETS_IDS: Record<string, number> = {
  "Jeux vidéo & Game Design": 1,
  "Développement Web": 2,
  "3D & Réalité Virtuelle": 3,
  "Design UI/UX": 4,
};

type TabId = "qr" | "resa" | "profil" | "mdp" | "compte";

const TABS: [TabId, string][] = [
  ["qr", "Mon QR Code"],
  ["resa", "Mes réservations"],
  ["profil", "Mon profil"],
  ["mdp", "Mot de passe"],
  ["compte", "Mon compte"],
];

const CHAMPS = [
  ["nom", "Nom", "text"],
  ["prenom", "Prénom", "text"],
  ["email", "Email", "email"],
] as const;

interface Message {
  type: "ok" | "err";
  text: string;
}

interface PasswordForm {
  ancien: string;
  nouveau: string;
  confirm: string;
}

interface ProfilForm {
  nom: string;
  prenom: string;
  email: string;
  centresInteret: string[];
}

const errText = (e: unknown): string =>
  e instanceof Error ? e.message : "Une erreur est survenue.";

export function EspaceParticipant() {
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabId>("qr");
  const [me, setMe] = useState<UserProfile | null>(null);
  const [resas, setResas] = useState<ReservationSummary[]>([]);
  const [form, setForm] = useState<ProfilForm | null>(null);

  const [pwd, setPwd] = useState<PasswordForm>({
    ancien: "",
    nouveau: "",
    confirm: "",
  });

  const [msg, setMsg] = useState<Message | null>(null);

  useEffect(() => {
    getMe()
      .then((data) => {
        const profil = data.profil;

        setMe(profil);

        setForm({
          nom: profil.nom,
          prenom: profil.prenom,
          email: profil.email,
          centresInteret: profil.centresInteret ?? [],
        });

        setResas(data.reservations);
      })
      .catch((e: unknown) => {
  if (
    typeof e === "object" &&
    e !== null &&
    "status" in e &&
    e.status === 401
  ) {
    navigate("/connexion");
  } else {
    setMsg({ type: "err", text: errText(e) });
  }
});
  }, [navigate]);

  const run = async (
    fn: () => Promise<void>,
    okText: string
  ) => {
    setMsg(null);

    try {
      await fn();
      setMsg({ type: "ok", text: okText });
    } catch (e) {
      setMsg({ type: "err", text: errText(e) });
    }
  };

  const logout = () => {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("token");
  navigate("/connexion");
};

  const saveProfil = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form) return;

    const data: ProfilPayload = {
      nom: form.nom,
      prenom: form.prenom,
      centreInteretIds: form.centresInteret
        .map((interet) => INTERETS_IDS[interet])
        .filter((id) => id !== undefined),
    };

    run(async () => {
      const updated = await updateMe(data);

      setMe(updated);

      setForm({
        nom: updated.nom,
        prenom: updated.prenom,
        email: updated.email,
        centresInteret: updated.centresInteret ?? [],
      });
    }, "Profil enregistré.");
  };

  const savePwd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (pwd.nouveau.length < 8) {
      return setMsg({
        type: "err",
        text: "Le mot de passe doit contenir au moins 8 caractères.",
      });
    }

    if (pwd.nouveau !== pwd.confirm) {
      return setMsg({
        type: "err",
        text: "Les deux mots de passe ne correspondent pas.",
      });
    }

    run(async () => {
      await changePassword({
        ancienMotDePasse: pwd.ancien,
        nouveauMotDePasse: pwd.nouveau,
      });

      setPwd({ ancien: "", nouveau: "", confirm: "" });
    }, "Mot de passe modifié.");
  };

  const removeAccount = async () => {
    if (
      !window.confirm(
        "Supprimer définitivement votre compte ? Cette action est irréversible."
      )
    ) {
      return;
    }

    try {
      await deleteMe();
      logout();
    } catch (e) {
      setMsg({ type: "err", text: errText(e) });
    }
  };

  const toggleInteret = (i: string) =>
    setForm((f) =>
      f
        ? {
            ...f,
            centresInteret: f.centresInteret.includes(i)
              ? f.centresInteret.filter((x) => x !== i)
              : [...f.centresInteret, i],
          }
        : f
    );

  if (!me || !form) {
    return <p className="ep-loading">{msg?.text ?? "Chargement…"}</p>;
  }

  return (
    <div className="ep">
      <header className="ep-nav">
        <Link to="/" className="ep-logo">
          JPO<br />MMI<br />MEAUX
        </Link>

        <nav>
          <Link to="/">Accueil</Link>
          <Link to="/formation">Formation</Link>
          <Link to="/jpo">JPO</Link>
          <Link to="/inscription">Inscription</Link>
        </nav>

        <button className="btn btn-dark" onClick={logout}>
          Se déconnecter
        </button>
      </header>

      <main className="ep-main">
        <aside className="ep-side">
          <p className="ep-hello">Bonjour {me.prenom}</p>

          {TABS.map(([id, label]) => (
            <button
              key={id}
              className={tab === id ? "on" : ""}
              onClick={() => {
                setTab(id);
                setMsg(null);
              }}
            >
              {label}
            </button>
          ))}
        </aside>

        <section className="ep-card">
          {msg && (
            <p role="status" className={`ep-msg ${msg.type}`}>
              {msg.text}
            </p>
          )}

          {tab === "qr" && (
            <div className="ep-qr">
              <div>
                <h1>Votre QR Code d'entrée</h1>
                <p>Présentez-le à l'accueil le jour de la JPO.</p>

                <span className={`badge ${me.presence ? "ok" : ""}`}>
                  {me.presence
                    ? "Présence validée"
                    : "Présence non validée"}
                </span>
              </div>

              <div className="qr-box">
                <QRCodeSVG value={me.qrCodeToken} size={200} />
              </div>
            </div>
          )}

          {tab === "resa" && (
            <>
              <h1>Mes réservations</h1>

              {resas.length === 0 ? (
                <p>Aucun créneau réservé pour l'instant.</p>
              ) : (
                <ul className="ep-list">
                  {resas.map((r) => (
                    <li key={r.idCreneau}>
                      <strong>{r.evenementTitre}</strong>
                      <span>
                        {r.dateReservation} · {r.heureDebut} - {r.heureFin}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <Link to="/reservations" className="btn btn-yellow">
                Gérer mes créneaux
              </Link>
            </>
          )}

          {tab === "profil" && (
            <form onSubmit={saveProfil}>
              <h1>Mon profil</h1>

              {CHAMPS.map(([key, label, type]) => (
                <label key={key}>
                  {label}

                  <input
                    type={type}
                    required
                    value={form[key]}
                    readOnly={key === "email"}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                </label>
              ))}

              <fieldset disabled={me.presence}>
                <legend>Centres d'intérêt</legend>

                {INTERETS.map((i) => (
                  <label key={i} className="check">
                    <input
                      type="checkbox"
                      checked={form.centresInteret.includes(i)}
                      onChange={() => toggleInteret(i)}
                    />
                    {i}
                  </label>
                ))}

                {me.presence && (
                  <small>
                    Verrouillés : votre présence a déjà été validée.
                  </small>
                )}
              </fieldset>

              <button className="btn btn-dark">Enregistrer</button>
            </form>
          )}

          {tab === "mdp" && (
            <form onSubmit={savePwd}>
              <h1>Changer de mot de passe</h1>

              <label>
                Mot de passe actuel
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={pwd.ancien}
                  onChange={(e) =>
                    setPwd({ ...pwd, ancien: e.target.value })
                  }
                />
              </label>

              <label>
                Nouveau mot de passe
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={pwd.nouveau}
                  onChange={(e) =>
                    setPwd({ ...pwd, nouveau: e.target.value })
                  }
                />
              </label>

              <label>
                Confirmer le nouveau mot de passe
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={pwd.confirm}
                  onChange={(e) =>
                    setPwd({ ...pwd, confirm: e.target.value })
                  }
                />
              </label>

              <button className="btn btn-dark">
                Modifier le mot de passe
              </button>
            </form>
          )}

          {tab === "compte" && (
            <>
              <h1>Mon compte</h1>

              <p>
                Vous pouvez vous déconnecter ou supprimer définitivement
                votre compte et toutes vos données (RGPD).
              </p>

              <div className="ep-actions">
                <button className="btn btn-dark" onClick={logout}>
                  Se déconnecter
                </button>

                <button className="btn btn-danger" onClick={removeAccount}>
                  Supprimer mon compte
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
