
import { apiFetch } from "./api";

// FORMULAIRE

export interface ChoixResponse {
  idChoix: number;
  libelle: string;
  ordre: number | null;
}

export interface QuestionResponse {
  idQuestion: number;
  intitule: string;
  type: string;
  ordre: number | null;
  obligatoire: boolean;
  choix: ChoixResponse[];
}

export interface FormulaireDetailResponse {
  idFormulaire: number;
  idJpo: number;
  titre: string;
  actif: boolean;
  dateOuverture: string | null;
  dateFermeture: string | null;
  questions: QuestionResponse[];
}

export interface FormulaireParticipantResponse {
  accessible: boolean;
  dejaRepondu: boolean;
  message: string | null;
  formulaire: FormulaireDetailResponse | null;
}

export interface ReponseItemRequest {
  idQuestion: number;
  valeurTexte?: string;
  valeurNumerique?: number;
  idChoix?: number;
  idsChoix?: number[];
}

export interface SoumissionRequest {
  reponses: ReponseItemRequest[];
}

export interface SoumissionResponse {
  idSoumission: number;
  idFormulaire: number;
  idUtilisateur: number;
  nomParticipant: string;
  prenomParticipant: string;
  emailParticipant: string;
  dateSoumission: string;
  reponses: {
    idReponse: number;
    idQuestion: number;
    intituleQuestion: string;
    valeurTexte: string | null;
    valeurNumerique: number | null;
    idChoix: number | null;
    libelleChoix: string | null;
  }[];
}

// COMMENTAIRES

export interface CommentaireRequest {
  idEvenement: number;
  contenu: string;
  note: number | null;
}

export interface CommentaireResponse {
  idCommentaire: number;
  idEvenement: number;
  titreEvenement: string;
  auteurPrenom: string;
  auteurInitialeNom: string;
  contenu: string;
  note: number | null;
  dateCommentaire: string;
}

export interface EvenementAvisResponse {
  idEvenement: number;
  titreEvenement: string;
  noteMoyenne: number | null;
  nombreCommentaires: number;
  commentaires: CommentaireResponse[];
}

// FORMULAIRE : APPELS API

export const getFormulaireCourant =
  (): Promise<FormulaireParticipantResponse> =>
    apiFetch<FormulaireParticipantResponse>("/formulaires/courant");

export const soumettreFormulaire = (
  idFormulaire: number,
  data: SoumissionRequest
): Promise<SoumissionResponse> =>
  apiFetch<SoumissionResponse>(
    `/formulaires/${idFormulaire}/soumissions`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

// COMMENTAIRES : APPELS API

export const getAvisEvenement = (
  idEvenement: number
): Promise<EvenementAvisResponse> =>
  apiFetch<EvenementAvisResponse>(
    `/commentaires/evenement/${idEvenement}`
  );

export const ajouterCommentaire = (
  data: CommentaireRequest
): Promise<CommentaireResponse> =>
  apiFetch<CommentaireResponse>("/commentaires", {
    method: "POST",
    body: JSON.stringify(data),
  });
