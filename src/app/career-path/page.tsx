'use client';

import { useState, useEffect } from 'react';
import { Player, GAMES, CareerEntry } from '@/lib/types';
import { getDailyPlayer, getDailyNumber, getTodayString, isSameDay } from '@/lib/daily';
import { players } from '@/lib/players';
import GameLayout from '@/components/GameLayout';
import PlayerSearch from '@/components/PlayerSearch';

const GAME_INFO = GAMES.find(g => g.type === 'career-path')!;
const MAX_ATTEMPTS = GAME_INFO.maxAttempts;
const STORAGE_KEY = 'futbol-games-career-path';

interface SavedState {
  date: string;
  guessIds: number[];
  solved: boolean;
  revealedCount: number;
}

function shuffleWithSeed(arr: CareerEntry[], seed: number): CareerEntry[] {
  const shuffled = [...arr];
  let s = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    s = ((s * 1103515245 + 12345) & 0x7fffffff);
    const j = s % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function CareerPathPage() {
  const [target, setTarget] = useState<Player | null>(null);
  const [shuffledCareer, setShuffledCareer] = useState<CareerEntry[]>([]);
  const [revealedCount, setRevealedCount] = useState(1);
  const [guesses, setGuesses] = useState<Player[]>([]);
  const [solved, setSolved] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [dailyNumber, setDailyNumber] = useState(1);

  useEffect(() => {
    const targetPlayer = getDailyPlayer('career-path');
    setTarget(targetPlayer);
    setDailyNumber(getDailyNumber());

    // Shuffle career history deterministically (not chronological to add difficulty)
    const seed = targetPlayer.id * 31 + getDailyNumber();
    const shuffled = shuffleWithSeed(targetPlayer.careerHistory, seed);
    setShuffledCareer(shuffled);

    // Restore state
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const state: SavedState = JSON.parse(saved);
        if (isSameDay(state.date)) {
          const restoredGuesses = state.guessIds
            .map(id => players.find(p => p.id === id))
            .filter((p): p is Player => !!p);
          setGuesses(restoredGuesses);
          setSolved(state.solved);
          setRevealedCount(state.revealedCount);
          setGameOver(state.solved || restoredGuesses.length >= MAX_ATTEMPTS);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const saveState = (guessIds: number[], isSolved: boolean, revealed: number) => {
    const state: SavedState = {
      date: getTodayString(),
      guessIds,
      solved: isSolved,
      revealedCount: revealed,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  };

  const handleGuess = (player: Player) => {
    if (!target || gameOver) return;

    const newGuesses = [...guesses, player];
    setGuesses(newGuesses);

    const isSolved = player.id === target.id;
    const newRevealed = Math.min(revealedCount + 1, shuffledCareer.length);
    const isOver = isSolved || newGuesses.length >= MAX_ATTEMPTS;

    if (isSolved) setSolved(true);
    if (isOver) setGameOver(true);
    if (!isSolved && !isOver) setRevealedCount(newRevealed);

    saveState(
      newGuesses.map(g => g.id),
      isSolved,
      isSolved ? revealedCount : newRevealed,
    );
  };

  const shareResults = () => {
    const emojis = guesses.map(g => {
      if (g.id === target?.id) return '🟩';
      return '🟥';
    });
    const clubs = '🏟️'.repeat(Math.min(revealedCount, shuffledCareer.length));
    const text = `Futbol Games - Trayectoria #${dailyNumber}\n${solved ? `${guesses.length}/${MAX_ATTEMPTS}` : 'X/' + MAX_ATTEMPTS}\n\n${emojis.join('')}\nPistas: ${clubs}\n\nfutbol-games.vercel.app`;
    navigator.clipboard.writeText(text);
  };

  if (!target || shuffledCareer.length === 0) return null;

  const usedIds = guesses.map(g => g.id);

  return (
    <GameLayout game={GAME_INFO} dailyNumber={dailyNumber}>
      {/* Instructions */}
      <div className="text-center mb-6">
        <p className="text-zinc-400 text-sm">
          ¿Qué jugador pasó por estos clubes?
        </p>
      </div>

      {/* Career clubs revealed */}
      <div className="space-y-2 mb-6">
        {shuffledCareer.map((entry, i) => {
          const isRevealed = i < revealedCount || gameOver;
          const isNew = i === revealedCount - 1 && !gameOver;

          return (
            <div
              key={i}
              className={`
                relative overflow-hidden rounded-xl border transition-all duration-500
                ${isRevealed
                  ? isNew
                    ? 'bg-blue-950/40 border-blue-700 animate-bounce-in'
                    : 'bg-zinc-900 border-zinc-700'
                  : 'bg-zinc-900/30 border-zinc-800/50'
                }
              `}
            >
              {isRevealed ? (
                <div className="px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-lg">
                      🏟️
                    </div>
                    <div>
                      <div className="font-bold text-white">{entry.club}</div>
                      <div className="text-xs text-zinc-500">
                        {entry.startYear} - {entry.endYear || 'Presente'}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-zinc-600 font-mono">
                    Pista {i + 1}
                  </div>
                </div>
              ) : (
                <div className="px-4 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800/50 flex items-center justify-center text-lg opacity-30">
                    🔒
                  </div>
                  <div className="text-zinc-600 text-sm">Pista bloqueada</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Search input */}
      {!gameOver && (
        <div className="mb-6">
          <PlayerSearch
            players={players}
            onSelect={handleGuess}
            excludeIds={usedIds}
            placeholder="¿Quién es el jugador?"
          />
        </div>
      )}

      {/* Guesses */}
      {guesses.length > 0 && (
        <div className="space-y-2 mb-6">
          <h3 className="text-xs text-zinc-500 uppercase tracking-wider font-medium">
            Intentos ({guesses.length}/{MAX_ATTEMPTS})
          </h3>
          {guesses.map((g, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 transition-all ${
                g.id === target.id
                  ? 'bg-green-950/30 border-green-700'
                  : 'bg-red-950/20 border-red-900/50'
              }`}
            >
              <span className={`text-lg ${g.id === target.id ? '' : 'grayscale opacity-50'}`}>
                {g.id === target.id ? '✅' : '❌'}
              </span>
              <div className="flex-1">
                <div className={`font-bold ${g.id === target.id ? 'text-green-400' : 'text-zinc-400'}`}>
                  {g.fullName}
                </div>
                <div className="text-xs text-zinc-600">{g.currentTeam}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Game Over */}
      {gameOver && (
        <div className="animate-slide-up">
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
                  Era <span className="text-white font-bold">{target.fullName}</span> — lo adivinaste con {revealedCount} pista{revealedCount !== 1 ? 's' : ''}
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl mb-1">😔</div>
                <h3 className="text-lg font-bold text-red-400 mb-1">No pudiste adivinar</h3>
                <p className="text-sm text-zinc-400">
                  Era <span className="text-white font-bold">{target.fullName}</span>
                </p>
              </>
            )}
            <button
              onClick={shareResults}
              className="mt-4 px-6 py-2.5 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-colors text-sm"
            >
              Compartir resultado
            </button>
          </div>

          {/* Full career */}
          <div className="mt-4 bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <h4 className="text-sm font-bold text-zinc-400 mb-3">Carrera completa</h4>
            <div className="space-y-2">
              {target.careerHistory
                .sort((a, b) => a.startYear - b.startYear)
                .map((entry, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-1 h-8 bg-blue-600 rounded-full" />
                  <div>
                    <div className="text-sm font-medium text-white">{entry.club}</div>
                    <div className="text-xs text-zinc-500">
                      {entry.startYear} - {entry.endYear || 'Presente'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </GameLayout>
  );
}
