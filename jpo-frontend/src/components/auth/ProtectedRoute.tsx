// garde de route -> bloque les pages privees si non connecte ou mauvais role
import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import type { Role } from "../../types/auth";

interface ProtectedRouteProps {
	allowedRole?: Role;
}

// composant vigile autour des routes privees dans App.tsx
export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
	const { user, isLoading } = useAuth();

	// attente reponse /auth/me au chargement -> evite redirection trop tot
	if (isLoading) {
		return (
			<div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-uge-ink/70">
				<Loader2
					className="h-7 w-7 animate-spin text-uge-indigo"
					aria-hidden="true"
				/>
				<p className="text-sm font-medium">
					Vérification de votre session...
				</p>
			</div>
		);
	}

	// pas connecté -> renvoie vers bon login
	if (!user) {
		const loginPath = allowedRole === "ADMIN" ? "/jpo/admin" : "/connexion";
		return <Navigate to={loginPath} replace />;
	}

	// connecté mais mauvais role (ex : participant qui tente /jpo/admin/dashboard)
	if (allowedRole && user.role !== allowedRole) {
		const fallbackPath =
			user.role === "ADMIN" ? "/jpo/admin/dashboard" : "/espace";
		return <Navigate to={fallbackPath} replace />;
	}

	// autorisé -> affiche la page enfant
	return <Outlet />;
}
