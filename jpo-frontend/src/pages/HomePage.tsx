import { Link } from 'react-router-dom';
import { Calendar, Compass, ArrowRight } from 'lucide-react';

export function HomePage() {
  return (
    <section className="space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12">
        <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full mb-4">
          Samedi 30 janvier 2027 · IUT de Meaux
        </span>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          Journée Portes Ouvertes — BUT MMI
        </h1>
        <p className="text-slate-600 max-w-2xl mb-6">
          Découvrez la formation Métiers du Multimédia et de l&apos;Internet, réservez vos créneaux
          d&apos;ateliers et explorez nos locaux grâce au jumeau numérique 3D.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/inscription"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            S&apos;inscrire à la JPO <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/programme"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            <Calendar className="w-4 h-4" /> Voir le programme
          </Link>
          <Link
            to="/visite-virtuelle"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            <Compass className="w-4 h-4" /> Visite virtuelle 3D
          </Link>
        </div>
      </div>
    </section>
  );
}
