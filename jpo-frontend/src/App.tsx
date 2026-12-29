import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AdminLayout } from "./layouts/AdminLayout";
import { PublicLayout } from "./layouts/PublicLayout";
import { HomePage } from "./pages/HomePage";
import { InscriptionPage } from "./pages/InscriptionPage";
import { LoginPage } from "./pages/LoginPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";

function PlaceholderPage({ title }: { title: string }) {
	return (
		<div className="mx-auto max-w-7xl px-6 py-16 lg:px-9">
			<h1 className="font-display text-4xl font-bold tracking-[-0.03em] mb-2">
				{title}
			</h1>
			<p className="text-uge-ink/60">Page en cours de développement.</p>
		</div>
	);
}

export default function App() {
	return (
		// AuthProvider tout en haut -> partage user/token/logout dans toute l'app
		<AuthProvider>
			<BrowserRouter>
				<Routes>
					<Route element={<PublicLayout />}>
						{/* espace Public */}
						<Route path="/" element={<HomePage />} />
						<Route
							path="/formation"
							element={
								<PlaceholderPage title="Département & Formation MMI" />
							}
						/>
						<Route
							path="/programme"
							element={
								<PlaceholderPage title="Programme JPO (Conférences & Ateliers)" />
							}
						/>
						<Route
							path="/visite-virtuelle"
							element={
								<PlaceholderPage title="Visite Virtuelle 3D (Unity)" />
							}
						/>
						<Route
							path="/infos"
							element={
								<PlaceholderPage title="Infos pratiques" />
							}
						/>
						<Route
							path="/avis"
							element={
								<PlaceholderPage title="Avis des visiteurs" />
							}
						/>
						<Route
							path="/inscription"
							element={<InscriptionPage />}
						/>
						<Route path="/connexion" element={<LoginPage />} />

						{/* espace Participant */}
						<Route
							element={
								<ProtectedRoute allowedRole="PARTICIPANT" />
							}
						>
							<Route
								path="/espace"
								element={
									<PlaceholderPage title="Mon Espace Participant" />
								}
							/>
						</Route>
					</Route>

					{/* connexion Admin */}
					<Route path="/jpo/admin" element={<AdminLoginPage />} />

					{/* espace Admin : plein écran, sans navbar ni footer du site */}
					<Route element={<ProtectedRoute allowedRole="ADMIN" />}>
						<Route element={<AdminLayout />}>
							<Route
								path="/jpo/admin/dashboard"
								element={<AdminDashboardPage />}
							/>
							{/* pages en attente : FRO-10, FRO-11, FRO-12, FRO-13, FRO-14 */}
							<Route
								path="/jpo/admin/participants"
								element={
									<PlaceholderPage title="Gestion des participants" />
								}
							/>
							<Route
								path="/jpo/admin/programme"
								element={
									<PlaceholderPage title="Gestion du programme" />
								}
							/>
							<Route
								path="/jpo/admin/dashboard/gestion-contenu-formation"
								element={
									<PlaceholderPage title="Gestion des contenus" />
								}
							/>
							<Route
								path="/jpo/admin/formulaire"
								element={
									<PlaceholderPage title="Formulaire & avis" />
								}
							/>
							<Route
								path="/jpo/admin/statistiques"
								element={
									<PlaceholderPage title="Statistiques" />
								}
							/>
						</Route>
					</Route>
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	);
}
