export default function EnseignementsForm({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
    return (
        <div>
            <h2 className="text-xl font-bold mb-4">Enseignements</h2>
            <p className="text-gray-700">
                Formulaire pour gérer les enseignements.
            </p>
            <button
                onClick={onBack}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
            >
                Retour
            </button>
            <button
                onClick={onNext}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
            >
                Suivant
            </button>
        </div>
    );
}