import { X, Trash2, AlertTriangle } from "lucide-react";
import { Surligne, Eclats, BarresBleues, Arc } from "../Decor";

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

            <div className="relative isolate w-full max-w-md overflow-hidden rounded-3xl bg-white p-8 shadow-2xl">

                {/* Formes décoratives */}
                <Arc className="absolute -right-12 -top-12 -z-10 h-36 w-36" />
                <BarresBleues className="absolute -bottom-3 left-4 -z-10 opacity-90" />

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
                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full">
                        <AlertTriangle size={23} className="text-uge-ink" />
                    </div>
                    <span className="rounded-full bg-[#4fd5f5] px-3 py-1 text-xs font-semibold capitalize text-uge-ink">
                        {objet}
                    </span>
                </div>

                {/* Texte */}
                <h2 className="flex items-start gap-2 font-display text-2xl font-bold tracking-tight">
                    <span>
                        Supprimer <Surligne couleur="bg-red-200">cet élément</Surligne> ?
                    </span>
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-uge-ink/70">
                    Vous allez supprimer :{" "}
                    <strong className="text-uge-ink">
                        {intitule}
                    </strong>
                    . Cette action est définitive.
                </p>

                {/* Actions */}
                <div className="mt-8 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-full border border-uge-ink/20 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-uge-mist"
                    >
                        Annuler
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        <Trash2 size={16} />
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
    );
}