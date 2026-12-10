import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { InscriptionPage } from './pages/InscriptionPage';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-9">
      <h1 className="font-display text-4xl font-bold tracking-[-0.03em] mb-2">{title}</h1>
      <p className="text-uge-ink/60">Page en cours de développement.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          {/* Espace Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/formation" element={<PlaceholderPage title="Département & Formation MMI" />} />
          <Route path="/programme" element={<PlaceholderPage title="Programme JPO (Conférences & Ateliers)" />} />
          <Route path="/visite-virtuelle" element={<PlaceholderPage title="Visite Virtuelle 3D (Unity)" />} />
          <Route path="/infos" element={<PlaceholderPage title="Infos pratiques" />} />
          <Route path="/avis" element={<PlaceholderPage title="Avis des visiteurs" />} />
          <Route path="/inscription" element={<InscriptionPage />} />
          <Route path="/connexion" element={<PlaceholderPage title="Connexion Participant" />} />

          {/* Espace Participant (protégé) */}
          <Route path="/espace" element={<PlaceholderPage title="Mon Espace Participant" />} />

          {/* Espace Admin (URL dédiée /jpo/admin) */}
          <Route path="/jpo/admin" element={<PlaceholderPage title="Connexion & Dashboard Admin" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
