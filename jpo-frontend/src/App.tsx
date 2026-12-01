import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">{title}</h1>
      <p className="text-slate-500">Page en cours de développement.</p>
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
          <Route path="/inscription" element={<PlaceholderPage title="Inscription JPO" />} />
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
