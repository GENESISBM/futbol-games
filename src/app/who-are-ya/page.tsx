'use client';

import { useState, useEffect, useCallback } from 'react';
import { Player, WhoAreYaResult, GAMES, POSITION_LABELS } from '@/lib/types';
import { getDailyPlayer, getDailyNumber, getTodayString, isSameDay } from '@/lib/daily';
import { players } from '@/lib/players';
import GameLayout from '@/components/GameLayout';
import PlayerSearch from '@/components/PlayerSearch';

const GAME_INFO = GAMES.find(g => g.type === 'who-are-ya')!;
const MAX_ATTEMPTS = GAME_INFO.maxAttempts;
const STORAGE_KEY = 'futbol-games-who-are-ya';

interface SavedState {
  date: string;
  guessIds: number[];
  solved: boolean;
}

function compareAge(guess: number, target: number): 'correct' | 'higher' | 'lower' {
  if (guess === target) return 'correct';
  return guess > target ? 'lower' : 'higher';
}

function compareAttr(a: string, b: string): 'correct' | 'wrong' {
  return a.toLowerCase() === b.toLowerCase() ? 'correct' : 'wrong';
}

function getBlurLevel(attempts: number, maxAttempts: number): number {
  const progress = attempts / maxAttempts;
  return Math.max(0, 20 - progress * 20);
}

function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

const matchColor = (status: string) => {
  switch (status) {
    case 'correct': return 'bg-green-600 border-green-500';
    case 'wrong': return 'bg-red-900/60 border-red-800';
    case 'higher': return 'bg-yellow-700/60 border-yellow-600';
    case 'lower': return 'bg-yellow-700/60 border-yellow-600';
    default: return 'bg-zinc-800 border-zinc-700';
  }
};

const matchIcon = (status: string) => {
  switch (status) {
    case 'correct': return '✓';
    case 'higher': return '↓';
    case 'lower': return '↑';
    default: return '✗';
  }
};

export default function WhoAreYaPage() {
  const [target, setTarget] = useState<Player | null>(null);
  const [guesses, setGuesses] = useState<WhoAreYaResult[]>([]);
  const [solved, setSolved] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [dailyNumber, setDailyNumber] = useState(1);

  useEffect(() => {
    const targetPlayer = getDailyPlayer('who-are-ya');
    setTarget(targetPlayer);
    setDailyNumber(getDailyNumber());

    // Restore saved state
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const state: SavedState = JSON.parse(saved);
        if (isSameDay(state.date)) {
          const restoredGuesses = state.guessIds
            .map(id => players.find(p => p.id === id))
            .filter((p): p is Player => !!p)
            .map(p => buildResult(p, targetPlayer));
          setGuesses(restoredGuesses);
          setSolved(state.solved);
          setGameOver(state.solved || restoredGuesses.length >= MAX_ATTEMPTS);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const buildResult = useCallback((guess: Player, tgt: Player): WhoAreYaResult => ({
    player: guess,
    nationality: compareAttr(guess.nationality, tgt.nationality),
    continent: compareAttr(guess.continent, tgt.continent),
    league: compareAttr(guess.league, tgt.league),
    team: compareAttr(guess.currentTeam, tgt.currentTeam),
    position: compareAttr(guess.position, tgt.position),
    age: compareAge(guess.age, tgt.age),
  }), []);

  const saveState = (guessIds: number[], isSolved: boolean) => {
    const state: SavedState = {
      date: getTodayString(),
      guessIds,
      solved: isSolved,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };

  const handleGuess = (player: Player) => {
    if (!target || gameOver) return;

    const result = buildResult(player, target);
    const newGuesses = [...guesses, result];
    setGuesses(newGuesses);

    const isSolved = player.id === target.id;
    const isOver = isSolved || newGuesses.length >= MAX_ATTEMPTS;

    if (isSolved) setSolved(true);
    if (isOver) setGameOver(true);

    saveState(newGuesses.map(g => g.player.id), isSolved);
  };

  const shareResults = () => {
    const emojis = guesses.map(g => {
      const attrs = [g.nationality, g.league, g.team, g.position, g.age === 'correct' ? 'correct' : 'wrong'];
      return attrs.map(a => a === 'correct' ? '🟩' : '🟥').join('');
    }).join('\n');
    const text = `Futbol Games - ¿Quién Sos? #${dailyNumber}\n${solved ? `${guesses.length}/${MAX_ATTEMPTS}` : 'X/' + MAX_ATTEMPTS}\n\n${emojis}\n\nfutbol-games.vercel.app`;
    navigator.clipboard.writeText(text);
  };

  if (!target) return null;

  const blurLevel = getBlurLevel(guesses.length, MAX_ATTEMPTS);
  const usedIds = guesses.map(g => g.player.id);

  return (
    <GameLayout game={GAME_INFO} dailyNumber={dailyNumber}>
      {/* Player silhouette / reveal */}
      <div className="flex justify-center mb-6">
        <div className="relative w-28 h-28 rounded-2xl bg-gradient-to-br from-green-900/40 to-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden">
          {gameOver ? (
            <div className="text-center animate-bounce-in">
              <div className="text-3xl font-black text-green-400">{getInitials(target.fullName)}</div>
              <div className="text-[10px] text-zinc-400 mt-1">{target.fullName}</div>
            </div>
          ) : (
            <div
              className="text-4xl font-black text-zinc-600 transition-all duration-700"
              style={{ filter: `blur(${blurLevel}px)` }}
            >
              {getInitials(target.fullName)}
            </div>
          )}
          {/* Blur overlay */}
          {!gameOver && (
            <div
              className="absolute inset-0 bg-zinc-900/60 transition-opacity duration-700"
              style={{ opacity: blurLevel / 30 }}
            />
          )}
        </div>
      </div>

      {/* Attempts counter */}
      <div className="flex justify-center gap-1.5 mb-4">
        {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
          <div
            key={i}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              i < guesses.length
                ? guesses[i]?.player.id === target.id
                  ? 'bg-green-500 scale-125'
                  : 'bg-red-500'
                : 'bg-zinc-700'
            }`}
          />
        ))}
      </div>

      {/* Search input */}
      {!gameOver && (
        <div className="mb-6">
          <PlayerSearch
            players={players}
            onSelect={handleGuess}
            excludeIds={usedIds}
            placeholder="Buscá un jugador..."
          />
        </div>
      )}

      {/* Column headers */}
      {guesses.length > 0 && (
        <div className="grid grid-cols-6 gap-1 mb-2 px-1">
          {['Jugador', 'País', 'Liga', 'Equipo', 'Pos', 'Edad'].map(h => (
            <div key={h} className="text-[10px] text-zinc-500 text-center font-medium uppercase tracking-wider">
              {h}
            </div>
          ))}
        </div>
      )}

      {/* Guesses */}
      <div className="space-y-1.5">
        {guesses.map((g, i) => (
          <div
            key={i}
            className="grid grid-cols-6 gap-1 animate-slide-up"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            {/* Player name */}
            <div className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-2 text-xs font-bold text-white truncate text-center">
              {g.player.name}
            </div>
            {/* Nationality */}
            <div className={`${matchColor(g.nationality)} border rounded-lg px-1 py-2 text-xs text-center flex flex-col items-center justify-center`}>
              <span className="text-[10px] truncate w-full">{g.player.nationality.slice(0, 6)}</span>
              <span className="text-[9px] opacity-70">{matchIcon(g.nationality)}</span>
            </div>
            {/* League */}
            <div className={`${matchColor(g.league)} border rounded-lg px-1 py-2 text-xs text-center flex flex-col items-center justify-center`}>
              <span className="text-[10px] truncate w-full">{g.player.league.slice(0, 6)}</span>
              <span className="text-[9px] opacity-70">{matchIcon(g.league)}</span>
            </div>
            {/* Team */}
            <div className={`${matchColor(g.team)} border rounded-lg px-1 py-2 text-xs text-center flex flex-col items-center justify-center`}>
              <span className="text-[10px] truncate w-full">{g.player.currentTeam.slice(0, 7)}</span>
              <span className="text-[9px] opacity-70">{matchIcon(g.team)}</span>
            </div>
            {/* Position */}
            <div className={`${matchColor(g.position)} border rounded-lg px-1 py-2 text-xs text-center flex flex-col items-center justify-center`}>
              <span className="text-[10px]">{POSITION_LABELS[g.player.position].slice(0, 5)}</span>
              <span className="text-[9px] opacity-70">{matchIcon(g.position)}</span>
            </div>
            {/* Age */}
            <div className={`${matchColor(g.age)} border rounded-lg px-1 py-2 text-xs text-center flex flex-col items-center justify-center`}>
              <span className="text-sm font-bold">{g.player.age}</span>
              <span className="text-[9px] opacity-70">{matchIcon(g.age)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Game Over */}
      {gameOver && (
        <div className="mt-8 animate-slide-up">
          <div className={`rounded-2xl border p-6 text-center ${
            solved
              ? 'bg-green-950/30 border-green-800'
              : 'bg-red-950/30 border-red-800'
          }`}>
            {solved ? (
              <>
                <div className="text-2xl mb-1">🎉</div>
                <h3 className="text-lg font-bold text-green-400 mb-1">¡Correcto!</h3>
                <p className="text-sm text-zinc-400">
                  Adivinaste a <span className="text-white font-bold">{target.fullName}</span> en {guesses.length} intento{guesses.length !== 1 ? 's' : ''}
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl mb-1">😔</div>
                <h3 className="text-lg font-bold text-red-400 mb-1">No pudiste adivinar</h3>
                <p className="text-sm text-zinc-400">
                  Era <span className="text-white font-bold">{target.fullName}</span> ({target.currentTeam})
                </p>
              </>
            )}
            <div className="mt-4 flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={shareResults}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-colors text-sm"
              >
                Compartir resultado
              </button>
            </div>
          </div>

          {/* Player details */}
          <div className="mt-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-zinc-500">Nombre</span>
                <p className="text-white font-medium">{target.fullName}</p>
              </div>
              <div>
                <span className="text-zinc-500">Nacionalidad</span>
                <p className="text-white font-medium">{target.nationality}</p>
              </div>
              <div>
                <span className="text-zinc-500">Equipo</span>
                <p className="text-white font-medium">{target.currentTeam}</p>
              </div>
              <div>
                <span className="text-zinc-500">Liga</span>
                <p className="text-white font-medium">{target.league}</p>
              </div>
              <div>
                <span className="text-zinc-500">Posición</span>
                <p className="text-white font-medium">{POSITION_LABELS[target.position]}</p>
              </div>
              <div>
                <span className="text-zinc-500">Edad</span>
                <p className="text-white font-medium">{target.age} años</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </GameLayout>
  );
}
