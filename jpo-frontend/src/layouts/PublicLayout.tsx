import { Link, Outlet } from 'react-router-dom';
import { Calendar, GraduationCap, Compass, User } from 'lucide-react';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white shadow">
        <nav className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="font-bold text-lg tracking-tight flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-blue-400" />
            <span>JPO MMI — IUT de Meaux</span>
          </Link>

          <div className="flex flex-wrap items-center gap-5 text-sm">
            <Link to="/formation" className="hover:text-blue-300 transition-colors">
              Formation MMI
            </Link>
            <Link to="/programme" className="hover:text-blue-300 transition-colors flex items-center gap-1">
              <Calendar className="w-4 h-4" /> Programme
            </Link>
            <Link to="/visite-virtuelle" className="hover:text-blue-300 transition-colors flex items-center gap-1">
              <Compass className="w-4 h-4" /> Visite 3D
            </Link>
            <Link
              to="/inscription"
              className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-md font-medium transition-colors"
            >
              S&apos;inscrire
            </Link>
            <Link to="/connexion" className="hover:text-blue-300 transition-colors flex items-center gap-1">
              <User className="w-4 h-4" /> Mon espace
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>

      <footer className="bg-slate-100 border-t border-slate-200 text-center text-xs text-slate-500 py-4">
        SAE 501 — Journée Portes Ouvertes du 30 janvier 2027 · Département MMI IUT de Meaux
      </footer>
    </div>
  );
}
