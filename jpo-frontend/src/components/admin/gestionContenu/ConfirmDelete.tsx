
import { X, Trash2, AlertTriangle } from "lucide-react";

export default function ConfirmDelete({
    intitule,
    objet = "formation",
    onConfirm,
    onCancel
}:{
    intitule: string;
    objet?: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">

                {/* Bouton fermer */}
                <button
                    type="button"
                    onClick={onCancel}
                    className="absolute right-5 top-5 text-uge-ink/50 transition hover:text-uge-ink"
                    aria-label="Fermer"
                >
                    <X size={20} />
                </button>

                {/* Icône */}
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-uge-mist">
                    <AlertTriangle size={23} className="text-uge-ink" />
                </div>

                {/* Texte */}
                <h2 className="font-display text-2xl font-bold tracking-tight">
                    Supprimer cet élément : {objet} ?
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-uge-ink/70">
                    Êtes-vous sûr de supprimer ({objet}){" "}
                    <strong className="text-uge-ink">{intitule}</strong>.
                    Cette action est définitive.
                </p>

                {/* Actions */}
                <div className="mt-8 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-full border border-uge-ink/15 px-5 py-3 text-sm font-semibold transition hover:bg-uge-mist"
                    >
                        Annuler
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className="flex items-center gap-2 rounded-full bg-uge-ink px-5 py-3 text-sm font-semibold text-white transition hover:opacity-80"
                    >
                        <Trash2 size={16} />
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
    );
}
