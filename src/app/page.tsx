import Link from 'next/link';
import { GAMES } from '@/lib/types';

export default function Home() {
  const today = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const availableGames = GAMES.filter(g => g.available);
  const comingSoonGames = GAMES.filter(g => !g.available);

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="pt-10 pb-6 px-4 text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center text-xl">
            ⚽
          </div>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white mb-2 tracking-tight">
          <span className="text-green-400">Futbol</span> Games
        </h1>
        <p className="text-zinc-400 text-base">Desafíos diarios de fútbol</p>
        <p className="text-zinc-600 text-sm mt-1 capitalize">{today}</p>
      </header>

      {/* Available Games */}
      <main className="max-w-2xl mx-auto px-4 pb-12">
        <div className="space-y-3 mb-10">
          {availableGames.map((game) => (
            <Link
              key={game.type}
              href={`/${game.type}`}
              className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 hover:border-green-800/50 hover:bg-zinc-800/80 transition-all duration-200 active:scale-[0.98]"
            >
              <div className="w-14 h-14 rounded-xl bg-zinc-800 group-hover:bg-zinc-700 flex items-center justify-center text-3xl transition-colors shrink-0">
                {game.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h2 className="text-lg font-bold text-white group-hover:text-green-400 transition-colors">
                    {game.nameEs}
                  </h2>
                  <span className={`${game.color} text-white text-[10px] px-2 py-0.5 rounded-full font-bold`}>
                    {game.maxAttempts} intentos
                  </span>
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {game.description}
                </p>
              </div>
              <svg
                className="w-5 h-5 text-zinc-600 group-hover:text-green-400 transition-colors shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>

        {/* Coming Soon */}
        {comingSoonGames.length > 0 && (
          <div>
            <h3 className="text-xs text-zinc-500 uppercase tracking-widest font-bold mb-3 px-1">
              Próximamente
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {comingSoonGames.map((game) => (
                <div
                  key={game.type}
                  className="rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4 text-center opacity-50"
                >
                  <div className="text-2xl mb-1.5">{game.icon}</div>
                  <div className="text-xs font-bold text-zinc-500">{game.nameEs}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Section */}
        <div className="mt-10 text-center">
          <div className="inline-flex items-center gap-6 bg-zinc-900 rounded-2xl px-8 py-4 border border-zinc-800">
            <div>
              <div className="text-2xl font-black text-green-400">3</div>
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Juegos</div>
            </div>
            <div className="w-px h-8 bg-zinc-700" />
            <div>
              <div className="text-2xl font-black text-white">24h</div>
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Nuevo desafío</div>
            </div>
            <div className="w-px h-8 bg-zinc-700" />
            <div>
              <div className="text-2xl font-black text-yellow-400">110+</div>
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Jugadores</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-zinc-600 text-xs border-t border-zinc-900">
        <p>Inspirado en los juegos de Davoo Xeneize y La Cobra</p>
      </footer>
    </div>
  );
}
