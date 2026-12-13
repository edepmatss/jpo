import { useState } from "react";
import FormationForm from "./FormationForm";
import ParcoursForm from "./ParcoursForm";
import EnseignementsForm from "./EnseignementsForm";
import RessourceForm from "./RessourceForm";
import Formations from "./Formations";

//Layout avec les étapes de création d'un contenu
export default function Etapes() {
    const [step, setStep] = useState(0);
    const [idFormation, setidFormation] = useState("")

    return (
        <div className="flex flex-col min-h-screen w-4/5 mx-auto pt-3">
            <h1 className="text-3xl font-bold mb-4">Formations & Contenus</h1>
            {/* barre des etapes */}
            {step === 1 && (
            <div className="flex items-center justify-center mb-4">
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-600"
                        }`}
                >
                    1
                </div>
                <div className="w-8 h-1 bg-gray-300 mx-2"></div>
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-600"
                        }`}
                >
                    2
                </div>
                <div className="w-8 h-1 bg-gray-300 mx-2"></div>
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? "bg-blue-500 text-white" : "bg-gray-300 text-gray-600"
                        }`}
                >
                    3
                </div>
            </div>
            )}

            {/* contenu des etapes */}
            {/* liste des formations */}
            {step === 0 && (
                <div className="bg-white p-6 rounded shadow-md w-full">
                    <Formations 
                        onNext={() => {
                            setidFormation("");
                            setStep(1);
                         }}
                        onAdd={(id) => {
                            setidFormation(id);
                            setStep(1);
                         }}
                />
                </div>
            )}
            {step === 1 && (
                <div className="bg-white p-6 rounded shadow-md w-full">
                    <FormationForm onNext={() => setStep(2)} onBack={() => setStep(0)} idFormation={idFormation}/>
                </div>
            )}
            {step === 2 && (
                <div className="bg-white p-6 rounded shadow-md w-full">
                    <ParcoursForm onNext={() => setStep(3)} onBack={() => setStep(1)} />
                </div>
            )}
            {step === 3 && (
                <div className="bg-white p-6 rounded shadow-md w-full">
                    <EnseignementsForm onNext={() => setStep(4)} onBack={() => setStep(2)} />
                </div>
            )}
            {step === 4 && (
                <div className="bg-white p-6 rounded shadow-md w-full">
                    <RessourceForm onNext={() => setStep(5)} onBack={() => setStep(3)} />
                </div>
            )}
        </div>
    );
}