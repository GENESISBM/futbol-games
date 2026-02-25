import Link from 'next/link';
import { GAMES } from '@/lib/types';

export default function Home() {
  const today = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="pt-12 pb-8 px-4 text-center">
        <h1 className="text-5xl font-bold text-white mb-2">
          <span className="text-green-400">Futbol</span> Games
        </h1>
        <p className="text-zinc-400 text-lg">Desafíos diarios de fútbol</p>
        <p className="text-zinc-600 text-sm mt-1 capitalize">{today}</p>
      </header>

      {/* Games Grid */}
      <main className="max-w-4xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES.map((game) => (
            <Link
              key={game.type}
              href={`/${game.type}`}
              className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 p-6 hover:border-zinc-600 hover:bg-zinc-800/80 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-4xl">{game.icon}</span>
                <span className={`${game.color} text-white text-xs px-2 py-1 rounded-full font-medium`}>
                  {game.maxAttempts} intentos
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mb-1 group-hover:text-green-400 transition-colors">
                {game.nameEs}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {game.description}
              </p>
              <div className="absolute inset-0 bg-gradient-to-t from-transparent to-transparent group-hover:from-green-500/5 transition-all duration-300" />
            </Link>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-6 bg-zinc-900 rounded-2xl px-8 py-4 border border-zinc-800">
            <div>
              <div className="text-2xl font-bold text-green-400">7</div>
              <div className="text-xs text-zinc-500">Juegos</div>
            </div>
            <div className="w-px h-8 bg-zinc-700" />
            <div>
              <div className="text-2xl font-bold text-white">24h</div>
              <div className="text-xs text-zinc-500">Nuevo desafío</div>
            </div>
            <div className="w-px h-8 bg-zinc-700" />
            <div>
              <div className="text-2xl font-bold text-yellow-400">73</div>
              <div className="text-xs text-zinc-500">Jugadores</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-zinc-600 text-sm border-t border-zinc-900">
        <p>Inspirado en los juegos de Davoo Xeneize y La Cobra</p>
      </footer>
    </div>
  );
}
