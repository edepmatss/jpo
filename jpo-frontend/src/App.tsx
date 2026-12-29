import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { PublicLayout } from "./layouts/PublicLayout";
import { HomePage } from "./pages/HomePage";
import { InscriptionPage } from "./pages/InscriptionPage";
import { InfosPage } from "./pages/InfosPage";
import { ProgrammePage } from "./pages/ProgrammePage";
import { LoginPage } from "./pages/LoginPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminGestionContenuPage } from "./pages/AdminGestionContenuPage";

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
						<Route path="/programme" element={<ProgrammePage />} />
						<Route
							path="/visite-virtuelle"
							element={
								<PlaceholderPage title="Visite Virtuelle 3D (Unity)" />
							}
						/>
						<Route path="/infos" element={<InfosPage />} />
						<Route
							path="/avis"
							element={
								<PlaceholderPage title="Avis des visiteurs" />
							}
						/>
						<Route
							path="/infos"
							element={
								<PlaceholderPage title="Infos pratiques" />
							}
						/>
						<Route path="/avis" element={<Avis />} />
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
    							path="/espaceParticipant"
    							element={<EspaceParticipant />}
							/>
						</Route>

						{/* dashboard Admin */}
						<Route element={<ProtectedRoute allowedRole="ADMIN" />}>
							<Route
								path="/jpo/admin/dashboard"
								element={
									<PlaceholderPage title="Dashboard Administrateur" />
								}
							/>

							{/* dashboard gestion contenu Admin */}
                                                <Route path="/jpo/admin/dashboard/gestion-contenu-formation" element={<AdminGestionContenuPage />} />
						</Route>
					</Route>

					{/* connexion Admin */}
					<Route path="/jpo/admin" element={<AdminLoginPage />} />
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	);
}
