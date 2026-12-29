import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";

import {
  ajouterCommentaire,
  getAvisEvenement,
  getFormulaireCourant,
  soumettreFormulaire,
  type CommentaireResponse,
  type EvenementAvisResponse,
  type FormulaireParticipantResponse,
  type QuestionResponse,
  type ReponseItemRequest,
} from "../services/avis";

import { getMe } from "../services/participant";

import "../styles/Avis.scss";

type ValeurQuestion = {
  texte: string;
  numerique: string;
  choix: string;
  choixMultiples: number[];
};

type ReponsesFormulaire = Record<number, ValeurQuestion>;

const valeurVide = (): ValeurQuestion => ({
  texte: "",
  numerique: "",
  choix: "",
  choixMultiples: [],
});

function Avis() {
  const [searchParams] = useSearchParams();
  const idEvenementParam = searchParams.get("idEvenement");
  const idEvenement = idEvenementParam ? Number(idEvenementParam) : null;

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [formulaireData, setFormulaireData] =
    useState<FormulaireParticipantResponse | null>(null);

  const [reponses, setReponses] = useState<ReponsesFormulaire>({});
  const [envoiFormulaire, setEnvoiFormulaire] = useState(false);
  const [formulaireEnvoye, setFormulaireEnvoye] = useState(false);

  const [presenceValidee, setPresenceValidee] = useState(false);
  const [connecte, setConnecte] = useState(false);

  const [avisEvenement, setAvisEvenement] =
    useState<EvenementAvisResponse | null>(null);
  const [chargementAvis, setChargementAvis] = useState(false);
  const [erreurAvis, setErreurAvis] = useState("");

  const [contenuCommentaire, setContenuCommentaire] = useState("");
  const [noteCommentaire, setNoteCommentaire] = useState(5);
  const [envoiCommentaire, setEnvoiCommentaire] = useState(false);
  const [commentaireEnvoye, setCommentaireEnvoye] = useState(false);

  // CHARGEMENT DU PARTICIPANT ET DU FORMULAIRE

  useEffect(() => {
    const chargerPage = async () => {
      setChargement(true);
      setErreur("");

      try {
        const participant = await getMe();

        setConnecte(true);
        setPresenceValidee(participant.profil.presence === true);

        const data = await getFormulaireCourant();
        setFormulaireData(data);

        if (data.formulaire) {
          const valeursInitiales: ReponsesFormulaire = {};

          data.formulaire.questions.forEach((question) => {
            valeursInitiales[question.idQuestion] = valeurVide();
          });

          setReponses(valeursInitiales);
        }
      } catch (error) {
        setConnecte(false);

        if (
          error instanceof Error &&
          "status" in error &&
          (error as { status: number }).status === 401
        ) {
          setErreur("Connectez-vous pour accéder à votre espace Avis.");
        } else {
          setErreur(
            error instanceof Error
              ? error.message
              : "Une erreur est survenue."
          );
        }
      } finally {
        setChargement(false);
      }
    };

    chargerPage();
  }, []);

  // CHARGEMENT DES AVIS D'UN ÉVÉNEMENT

  const chargerAvisEvenement = async () => {
    if (!idEvenement || !Number.isInteger(idEvenement) || idEvenement <= 0) {
      return;
    }

    setChargementAvis(true);
    setErreurAvis("");

    try {
      const data = await getAvisEvenement(idEvenement);
      setAvisEvenement(data);
    } catch (error) {
      setErreurAvis(
        error instanceof Error
          ? error.message
          : "Impossible de charger les commentaires."
      );
    } finally {
      setChargementAvis(false);
    }
  };

  useEffect(() => {
    chargerAvisEvenement();
  }, [idEvenement]);

  // MODIFICATION DES RÉPONSES

  const modifierReponse = (
    idQuestion: number,
    modification: Partial<ValeurQuestion>
  ) => {
    setReponses((anciennes) => ({
      ...anciennes,
      [idQuestion]: {
        ...anciennes[idQuestion],
        ...modification,
      },
    }));
  };

  const questionEstRenseignee = (
    question: QuestionResponse,
    valeur: ValeurQuestion
  ) => {
    switch (question.type) {
      case "NOTE":
        return valeur.numerique !== "";

      case "TEXTE_LIBRE":
      case "OUI_NON":
        return valeur.texte.trim() !== "";

      case "CHOIX_UNIQUE":
        return valeur.choix !== "";

      case "CHOIX_MULTIPLE":
        return valeur.choixMultiples.length > 0;

      default:
        return false;
    }
  };

  // CONSTRUCTION DES RÉPONSES API

  const construireReponses = (
    questions: QuestionResponse[]
  ): ReponseItemRequest[] => {
    const resultat: ReponseItemRequest[] = [];

    questions.forEach((question) => {
      const valeur = reponses[question.idQuestion] || valeurVide();

      if (!questionEstRenseignee(question, valeur)) {
        return;
      }

      switch (question.type) {
        case "NOTE":
          resultat.push({
            idQuestion: question.idQuestion,
            valeurNumerique: Number(valeur.numerique),
          });
          break;

        case "TEXTE_LIBRE":
        case "OUI_NON":
          resultat.push({
            idQuestion: question.idQuestion,
            valeurTexte: valeur.texte.trim(),
          });
          break;

        case "CHOIX_UNIQUE":
          resultat.push({
            idQuestion: question.idQuestion,
            idChoix: Number(valeur.choix),
          });
          break;

        case "CHOIX_MULTIPLE":
          resultat.push({
            idQuestion: question.idQuestion,
            idsChoix: valeur.choixMultiples,
          });
          break;
      }
    });

    return resultat;
  };

  // ENVOI DU FORMULAIRE

  const handleSubmitFormulaire = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!formulaireData?.formulaire) return;

    const questions = formulaireData.formulaire.questions;

    const questionObligatoireManquante = questions.find((question) => {
      if (!question.obligatoire) return false;

      const valeur = reponses[question.idQuestion] || valeurVide();
      return !questionEstRenseignee(question, valeur);
    });

    if (questionObligatoireManquante) {
      setErreur(
        `Merci de répondre à la question : ${questionObligatoireManquante.intitule}`
      );
      return;
    }

    const reponsesApi = construireReponses(questions);

    if (reponsesApi.length === 0) {
      setErreur("Merci de renseigner au moins une réponse.");
      return;
    }

    setEnvoiFormulaire(true);
    setErreur("");

    try {
      await soumettreFormulaire(
        formulaireData.formulaire.idFormulaire,
        { reponses: reponsesApi }
      );

      setFormulaireEnvoye(true);
      setFormulaireData((ancienne) =>
        ancienne
          ? {
              ...ancienne,
              accessible: false,
              dejaRepondu: true,
            }
          : ancienne
      );
    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Impossible d'envoyer le formulaire."
      );
    } finally {
      setEnvoiFormulaire(false);
    }
  };

  // ENVOI D'UN COMMENTAIRE

  const handleSubmitCommentaire = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!idEvenement || !presenceValidee) return;

    if (!contenuCommentaire.trim()) {
      setErreurAvis("Le commentaire ne peut pas être vide.");
      return;
    }

    setEnvoiCommentaire(true);
    setErreurAvis("");
    setCommentaireEnvoye(false);

    try {
      await ajouterCommentaire({
        idEvenement,
        contenu: contenuCommentaire.trim(),
        note: noteCommentaire,
      });

      setContenuCommentaire("");
      setNoteCommentaire(5);
      setCommentaireEnvoye(true);

      await chargerAvisEvenement();
    } catch (error) {
      setErreurAvis(
        error instanceof Error
          ? error.message
          : "Impossible de publier votre commentaire."
      );
    } finally {
      setEnvoiCommentaire(false);
    }
  };

  // AFFICHAGE DES QUESTIONS

  const afficherQuestion = (question: QuestionResponse) => {
    const valeur = reponses[question.idQuestion] || valeurVide();

    return (
      <div className="avis-question" key={question.idQuestion}>
        <label className="avis-question__titre">
          {question.intitule}
          {question.obligatoire && (
            <span className="avis-question__required"> *</span>
          )}
        </label>

        {question.type === "TEXTE_LIBRE" && (
          <textarea
            className="avis-textarea"
            value={valeur.texte}
            onChange={(event) =>
              modifierReponse(question.idQuestion, {
                texte: event.target.value,
              })
            }
            placeholder="Votre réponse..."
            required={question.obligatoire}
            rows={4}
          />
        )}

        {question.type === "OUI_NON" && (
          <div className="avis-options">
            {["Oui", "Non"].map((option) => (
              <label className="avis-option" key={option}>
                <input
                  type="radio"
                  name={`question-${question.idQuestion}`}
                  value={option}
                  checked={valeur.texte === option}
                  onChange={() =>
                    modifierReponse(question.idQuestion, {
                      texte: option,
                    })
                  }
                  required={question.obligatoire}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}

        {question.type === "NOTE" && (
          <div className="avis-note-options">
            {[1, 2, 3, 4, 5].map((note) => (
              <label
                className={`avis-note ${
                  Number(valeur.numerique) === note
                    ? "avis-note--active"
                    : ""
                }`}
                key={note}
              >
                <input
                  type="radio"
                  name={`question-${question.idQuestion}`}
                  value={note}
                  checked={Number(valeur.numerique) === note}
                  onChange={() =>
                    modifierReponse(question.idQuestion, {
                      numerique: String(note),
                    })
                  }
                  required={question.obligatoire}
                />
                {note}
              </label>
            ))}
          </div>
        )}

        {question.type === "CHOIX_UNIQUE" && (
          <div className="avis-options">
            {question.choix.map((choix) => (
              <label className="avis-option" key={choix.idChoix}>
                <input
                  type="radio"
                  name={`question-${question.idQuestion}`}
                  value={choix.idChoix}
                  checked={valeur.choix === String(choix.idChoix)}
                  onChange={() =>
                    modifierReponse(question.idQuestion, {
                      choix: String(choix.idChoix),
                    })
                  }
                  required={question.obligatoire}
                />
                <span>{choix.libelle}</span>
              </label>
            ))}
          </div>
        )}

        {question.type === "CHOIX_MULTIPLE" && (
          <div className="avis-options">
            {question.choix.map((choix) => (
              <label className="avis-option" key={choix.idChoix}>
                <input
                  type="checkbox"
                  checked={valeur.choixMultiples.includes(choix.idChoix)}
                  onChange={(event) => {
                    const nouvellesValeurs = event.target.checked
                      ? [...valeur.choixMultiples, choix.idChoix]
                      : valeur.choixMultiples.filter(
                          (id) => id !== choix.idChoix
                        );

                    modifierReponse(question.idQuestion, {
                      choixMultiples: nouvellesValeurs,
                    });
                  }}
                />
                <span>{choix.libelle}</span>
              </label>
            ))}
          </div>
        )}

        <span className="avis-question__type">
          {question.obligatoire ? "Question obligatoire" : "Facultatif"}
        </span>
      </div>
    );
  };

  // RENDU

  if (chargement) {
    return (
      <main className="avis-page">
        <div className="avis-container">
          <p className="avis-loading">Chargement de votre espace Avis...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="avis-page">
      <div className="avis-container">
        <header className="avis-header">
          <span className="avis-eyebrow">JOURNÉE PORTES OUVERTES</span>
          <h1>Vos avis comptent</h1>
          <p>
            Partagez votre expérience et aidez-nous à améliorer les prochaines
            journées portes ouvertes.
          </p>
        </header>

        {/* ================= FORMULAIRE DE SATISFACTION ================= */}

        <section className="avis-section">
          <div className="avis-section__heading">
            <div>
              <span className="avis-eyebrow">VOTRE EXPÉRIENCE</span>
              <h2>Formulaire de satisfaction</h2>
            </div>
          </div>

          {!connecte && (
            <div className="avis-message">
              <h3>Connexion nécessaire</h3>
              <p>
                Vous devez être connecté pour accéder au formulaire de
                satisfaction.
              </p>
            </div>
          )}

          {connecte && !presenceValidee && (
            <div className="avis-message">
              <h3>Formulaire réservé aux participants présents</h3>
              <p>
                Votre présence doit être validée par scan de votre QR code le
                jour de la JPO pour accéder au formulaire et publier un avis.
              </p>
            </div>
          )}

          {connecte && presenceValidee && formulaireData?.dejaRepondu && (
            <div className="avis-success">
              <h3>Merci pour votre participation !</h3>
              <p>Vous avez déjà répondu au formulaire de satisfaction.</p>
            </div>
          )}

          {connecte &&
            presenceValidee &&
            !formulaireEnvoye &&
            formulaireData?.accessible &&
            formulaireData.formulaire && (
              <form
                className="avis-form"
                onSubmit={handleSubmitFormulaire}
              >
                <div className="avis-form__intro">
                  <h3>{formulaireData.formulaire.titre}</h3>
                  <p>
                    Répondez aux questions ci-dessous. Les questions marquées
                    d'un astérisque sont obligatoires.
                  </p>
                </div>

                {formulaireData.formulaire.questions
                  .slice()
                  .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
                  .map(afficherQuestion)}

                <button
                  className="avis-button"
                  type="submit"
                  disabled={envoiFormulaire}
                >
                  {envoiFormulaire
                    ? "Envoi en cours..."
                    : "Envoyer mes réponses"}
                </button>
              </form>
            )}

          {connecte &&
            presenceValidee &&
            !formulaireEnvoye &&
            !formulaireData?.accessible &&
            !formulaireData?.dejaRepondu && (
              <div className="avis-message">
                <h3>Formulaire indisponible</h3>
                <p>
                  {formulaireData?.message ||
                    "Le formulaire de satisfaction n'est pas disponible pour le moment."}
                </p>
              </div>
            )}

          {formulaireEnvoye && (
            <div className="avis-success">
              <h3>Merci pour votre retour !</h3>
              <p>
                Vos réponses ont bien été enregistrées. Merci d'avoir pris le
                temps de partager votre expérience.
              </p>
            </div>
          )}
        </section>

        {/* ================= COMMENTAIRES EVENT ================= */}

        <section className="avis-section">
          <div className="avis-section__heading">
            <div>
              <span className="avis-eyebrow">PARTAGEZ VOTRE AVIS</span>
              <h2>Les avis sur les événements</h2>
            </div>
          </div>

          {!idEvenement && (
            <div className="avis-message">
              <h3>Choisissez un événement</h3>
              <p>
                Pour consulter les commentaires et publier votre avis, accédez
                à cette page depuis la fiche de l'événement concerné.
              </p>
            </div>
          )}

          {idEvenement !== null &&
            (!Number.isInteger(idEvenement) || idEvenement <= 0) && (
              <div className="avis-alert avis-alert--error">
                L'identifiant de l'événement est invalide.
              </div>
            )}

          {idEvenement && chargementAvis && (
            <p className="avis-loading">Chargement des commentaires...</p>
          )}

          {erreurAvis && (
            <div className="avis-alert avis-alert--error" role="alert">
              {erreurAvis}
            </div>
          )}

          {avisEvenement && (
            <>
              <div className="avis-event-summary">
                <h3>{avisEvenement.titreEvenement}</h3>
                <div className="avis-event-summary__rating">
                  <span className="avis-stars">
                    {avisEvenement.noteMoyenne !== null
                      ? "★".repeat(
                          Math.max(
                            0,
                            Math.min(5, Math.round(avisEvenement.noteMoyenne))
                          )
                        )
                      : "☆☆☆☆☆"}
                  </span>
                  <span>
                    {avisEvenement.noteMoyenne !== null
                      ? `${avisEvenement.noteMoyenne.toFixed(1)} / 5`
                      : "Pas encore de note"}
                  </span>
                  <span>
                    {avisEvenement.nombreCommentaires} avis
                  </span>
                </div>
              </div>

              {connecte && presenceValidee && (
                <form
                  className="avis-comment-form"
                  onSubmit={handleSubmitCommentaire}
                >
                  <h3>Laisser un commentaire</h3>

                  <label className="avis-question__titre">
                    Votre note
                  </label>

                  <div className="avis-note-options">
                    {[1, 2, 3, 4, 5].map((note) => (
                      <label
                        className={`avis-note ${
                          noteCommentaire === note
                            ? "avis-note--active"
                            : ""
                        }`}
                        key={note}
                      >
                        <input
                          type="radio"
                          name="note-commentaire"
                          value={note}
                          checked={noteCommentaire === note}
                          onChange={() => setNoteCommentaire(note)}
                        />
                        {note}
                      </label>
                    ))}
                  </div>

                  <label
                    className="avis-question__titre"
                    htmlFor="commentaire"
                  >
                    Votre commentaire
                  </label>

                  <textarea
                    id="commentaire"
                    className="avis-textarea"
                    value={contenuCommentaire}
                    onChange={(event) =>
                      setContenuCommentaire(event.target.value)
                    }
                    placeholder="Partagez votre expérience..."
                    maxLength={2000}
                    rows={5}
                    required
                  />

                  <span className="avis-character-count">
                    {contenuCommentaire.length} / 2000 caractères
                  </span>

                  <button
                    className="avis-button"
                    type="submit"
                    disabled={envoiCommentaire}
                  >
                    {envoiCommentaire
                      ? "Publication..."
                      : "Publier mon commentaire"}
                  </button>

                  {commentaireEnvoye && (
                    <p className="avis-inline-success">
                      Votre commentaire a bien été publié !
                    </p>
                  )}
                </form>
              )}

              {!connecte && (
                <div className="avis-message">
                  Connectez-vous pour publier un commentaire.
                </div>
              )}

              {connecte && !presenceValidee && (
                <div className="avis-message">
                  Seuls les participants dont la présence a été validée
                  peuvent publier un commentaire.
                </div>
              )}

              <div className="avis-comments">
                <h3>
                  Commentaires ({avisEvenement.commentaires.length})
                </h3>

                {avisEvenement.commentaires.length === 0 && (
                  <p className="avis-empty">
                    Aucun commentaire pour cet événement. Soyez le premier à
                    partager votre expérience !
                  </p>
                )}

                {avisEvenement.commentaires.map(
                  (commentaire: CommentaireResponse) => (
                    <article
                      className="avis-comment"
                      key={commentaire.idCommentaire}
                    >
                      <div className="avis-comment__top">
                        <div className="avis-comment__author">
                          <div className="avis-avatar">
                            {commentaire.auteurPrenom
                              ?.charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {commentaire.auteurPrenom}{" "}
                              {commentaire.auteurInitialeNom}
                            </strong>
                            <span>
                              {new Date(
                                commentaire.dateCommentaire
                              ).toLocaleDateString("fr-FR")}
                            </span>
                          </div>
                        </div>

                        {commentaire.note !== null && (
                          <span className="avis-comment__rating">
                            {"★".repeat(commentaire.note)}
                            {"☆".repeat(5 - commentaire.note)}
                          </span>
                        )}
                      </div>

                      <p>{commentaire.contenu}</p>
                    </article>
                  )
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Avis;
