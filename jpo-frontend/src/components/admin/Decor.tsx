import type { ReactNode } from "react";

// Texte surligné façon feutre
export function Surligne({
    children,
    couleur = "bg-[#eaff2e]",
}: {
    children: ReactNode;
    couleur?: string;
}) {
    return (
        <span className="relative isolate inline-block">
            <span
                aria-hidden
                className={`absolute inset-x-[-0.15em] bottom-[0.08em] top-[0.45em] -z-10 -rotate-1 rounded-sm ${couleur}`}
            />
            {children}
        </span>
    );
}

// Trois petits traits jaunes
export function Eclats({ className = "" }: { className?: string }) {
    return (
        <svg
            aria-hidden
            viewBox="0 0 40 40"
            className={`h-8 w-8 ${className}`}
            fill="none"
            stroke="#d4ee00"
            strokeWidth="4"
            strokeLinecap="round"
        >
            <path d="M8 32 L14 20" />
            <path d="M20 28 L24 12" />
            <path d="M30 30 L38 20" />
        </svg>
    );
}

// Deux barres bleues inclinées
export function BarresBleues({ className = "" }: { className?: string }) {
    return (
        <div aria-hidden className={`pointer-events-none flex gap-2 ${className}`}>
            <span className="h-16 w-2.5 rotate-[20deg] rounded-full bg-[#2f6bff]" />
            <span className="h-11 w-2.5 rotate-[20deg] rounded-full bg-[#2f6bff]" />
        </div>
    );
}

// Arc jaune
export function Arc({ className = "" }: { className?: string }) {
    return (
        <div
            aria-hidden
            className={`pointer-events-none -rotate-12 rounded-full border-[14px] border-[#eaff2e] border-b-transparent border-l-transparent ${className}`}
        />
    );
}