// layout de l'espace admin : menu à gauche, sans la navbar ni le footer du site
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { LazyMotion, domAnimation } from "framer-motion";
import {
	BarChart3,
	BookOpen,
	CalendarRange,
	ExternalLink,
	LayoutDashboard,
	LogOut,
	Menu,
	MessageSquareText,
	Users,
} from "lucide-react";
import logo from "../assets/logocomplet.png";
import { useAuth } from "../context/AuthContext";

const LIENS = [
	{ to: "/jpo/admin/dashboard", label: "Tableau de bord", icone: LayoutDashboard },
	{ to: "/jpo/admin/participants", label: "Participants", icone: Users },
	{ to: "/jpo/admin/programme", label: "Programme", icone: CalendarRange },
	{ to: "/jpo/admin/dashboard/gestion-contenu-formation", label: "Contenus", icone: BookOpen },
	{ to: "/jpo/admin/formulaire", label: "Formulaire & avis", icone: MessageSquareText },
	{ to: "/jpo/admin/statistiques", label: "Statistiques", icone: BarChart3 },
];

const STYLE_LIEN = "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium";

export function AdminLayout() {
	const { user, logout } = useAuth();
	const { pathname } = useLocation();
	const [menuOuvert, setMenuOuvert] = useState(false); // utile seulement sur mobile

	// à chaque changement de page : on ferme le menu et on remonte en haut
	useEffect(() => {
		setMenuOuvert(false);
		window.scrollTo(0, 0);
	}, [pathname]);

	return (
		// LazyMotion : nécessaire aux animations utilisées dans les pages
		<LazyMotion features={domAnimation} strict>
			<div className="min-h-screen bg-uge-mist lg:flex">
				<header className="flex items-center justify-between bg-white px-5 py-3 lg:hidden">
					<img src={logo} alt="JPO MMI Meaux" className="h-10 w-auto" />
					<button
						type="button"
						aria-label="Menu"
						aria-expanded={menuOuvert}
						onClick={() => setMenuOuvert(!menuOuvert)}
						className="p-2.5"
					>
						<Menu className="h-6 w-6" aria-hidden="true" />
					</button>
				</header>

				<aside
					className={`${menuOuvert ? "flex" : "hidden"} flex-col border-r border-uge-ink/10 bg-white p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}
				>
					<img src={logo} alt="JPO MMI Meaux" className="mb-6 ml-3 hidden h-10 w-auto self-start lg:block" />

					<nav aria-label="Administration" className="space-y-1">
						{LIENS.map((lien) => (
							<NavLink
								key={lien.to}
								to={lien.to}
								end
								className={({ isActive }) =>
									`${STYLE_LIEN} ${isActive ? "bg-uge-indigo-soft text-uge-indigo" : "hover:bg-uge-mist"}`
								}
							>
								<lien.icone className="h-5 w-5" aria-hidden="true" />
								{lien.label}
							</NavLink>
						))}
					</nav>

					<div className="mt-6 border-t border-uge-ink/10 pt-4 lg:mt-auto">
						<p className="px-3 pb-2 text-sm font-semibold">
							{user?.prenom} {user?.nom}
						</p>
						<Link to="/" className={`${STYLE_LIEN} hover:bg-uge-mist`}>
							<ExternalLink className="h-5 w-5" aria-hidden="true" />
							Voir le site
						</Link>
						{/* une fois déconnecté, ProtectedRoute renvoie vers la page de connexion */}
						<button type="button" onClick={logout} className={`${STYLE_LIEN} hover:bg-uge-mist`}>
							<LogOut className="h-5 w-5" aria-hidden="true" />
							Déconnexion
						</button>
					</div>
				</aside>

				<main className="min-w-0 flex-1">
					<Outlet />
				</main>
			</div>
		</LazyMotion>
	);
}
