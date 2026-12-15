import { useState } from "react";
import FormationForm from "./FormationForm";
import ParcoursForm from "./ParcoursForm";
import EnseignementsForm from "./EnseignementsForm";
import RessourceForm from "./RessourceForm";
import Formations from "./Formations";

const ETAPES = ["Formations", "Parcours", "Enseignements", "Ressources"];

export default function Etapes() {
  const [step, setStep] = useState(0);
  const [idFormation, setIdFormation] = useState<number | null>(null);

  const isCurrentStep = (etape: number) => {
    return step === etape;
  };

  return (
    <div className="flex min-h-screen w-4/5 mx-auto flex-col pt-3">
      <h1 className="mb-4 text-3xl font-bold">Formations & Contenus</h1>

      {/* nav étapes */}
      <ul className="relative flex flex-row gap-x-2 justify-center">
        {ETAPES.map((nom, i) => {
          const numero = i + 1;
          const desactive = numero > 1 && idFormation === null;

          return (
            <li
              key={nom}
              className="flex items-center gap-x-2 shrink basis-0 flex-1 group"
            >
              <button
                disabled={desactive}
                className={`min-w-7 min-h-7 inline-flex justify-center items-center text-xs align-middle p-4 rounded-full disabled:cursor-not-allowed disabled:opacity-40 ${
                  isCurrentStep(numero) ? "bg-uge-indigo" : "bg-white border"
                }`}
                onClick={() => setStep(numero)}
              >
                <span className="size-7 flex justify-center items-center shrink-0 bg-uge-mist border font-medium text-secondary-foreground rounded-full">
                  {numero}
                </span>
                <span
                  className={`ms-2 block text-sm font-medium text-foreground ${
                    isCurrentStep(numero) ? "text-white" : "text-dark"
                  }`}
                >
                  {nom}
                </span>
              </button>
              <hr className="w-full h-px flex-1 bg-surface-1 group-last:hidden"></hr>
            </li>
          );
        })}
      </ul>

      {/* affichage des components par étapes */}
      {step === 0 && (
        <div className="w-full rounded shadow-md bg-white p-6">
          <Formations
            onNext={() => {
              setIdFormation(null);
              setStep(1);
            }}
            onAdd={(id) => {
              setIdFormation(Number(id));
              setStep(1);
            }}
          />
        </div>
      )}

      {step === 1 && (
        <div className="w-full rounded shadow-md bg-white p-6">
          <FormationForm
            idFormation={idFormation ?? undefined}
            onBack={() => setStep(0)}
            onNext={(id) => {
              setIdFormation(id);
              setStep(2);
            }}
          />
        </div>
      )}

      {step === 2 && idFormation !== null && (
        <div className="w-full rounded shadow-md bg-white p-6">
          <ParcoursForm
            idFormation={idFormation}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        </div>
      )}

      {step === 3 && idFormation !== null && (
        <div className="w-full rounded shadow-md bg-white p-6">
          <EnseignementsForm
            idFormation={idFormation}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        </div>
      )}

      {step === 4 && idFormation !== null && (
        <div className="w-full rounded shadow-md bg-white p-6">
          <RessourceForm
            idFormation={idFormation}
            onNext={() => setStep(0)}
            onBack={() => setStep(3)}
          />
        </div>
      )}
    </div>
  );
}