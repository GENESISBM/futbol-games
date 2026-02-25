'use client';

import { useState, useEffect, useCallback } from 'react';
import { GAMES, LetterStatus, WordleRow } from '@/lib/types';
import { getDailyPlayer, getDailyNumber, getTodayString, isSameDay } from '@/lib/daily';
import { normalizeForWordle } from '@/lib/players';
import GameLayout from '@/components/GameLayout';
import Keyboard from '@/components/Keyboard';

const GAME_INFO = GAMES.find(g => g.type === 'wordle')!;
const MAX_ATTEMPTS = GAME_INFO.maxAttempts;
const STORAGE_KEY = 'futbol-games-wordle';

interface SavedState {
  date: string;
  rows: WordleRow[];
  solved: boolean;
  currentRow: number;
}

function evaluateGuess(guess: string, target: string): WordleRow {
  const letters: WordleRow['letters'] = [];
  const targetChars = target.split('');
  const guessChars = guess.split('');

  // First pass: find correct positions
  const used = new Array(target.length).fill(false);
  const statuses: LetterStatus[] = new Array(guess.length).fill('absent');

  for (let i = 0; i < guessChars.length; i++) {
    if (guessChars[i] === targetChars[i]) {
      statuses[i] = 'correct';
      used[i] = true;
    }
  }

  // Second pass: find present letters
  for (let i = 0; i < guessChars.length; i++) {
    if (statuses[i] === 'correct') continue;
    for (let j = 0; j < targetChars.length; j++) {
      if (!used[j] && guessChars[i] === targetChars[j]) {
        statuses[i] = 'present';
        used[j] = true;
        break;
      }
    }
  }

  for (let i = 0; i < guessChars.length; i++) {
    letters.push({ char: guessChars[i], status: statuses[i] });
  }

  return { letters, submitted: true };
}

const cellColors: Record<LetterStatus, string> = {
  correct: 'bg-green-600 border-green-500 text-white',
  present: 'bg-yellow-600 border-yellow-500 text-white',
  absent: 'bg-zinc-800 border-zinc-700 text-zinc-400',
};

export default function WordlePage() {
  const [targetWord, setTargetWord] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [rows, setRows] = useState<WordleRow[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentRowIndex, setCurrentRowIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [shakeRow, setShakeRow] = useState(-1);
  const [dailyNumber, setDailyNumber] = useState(1);
  const [letterStatuses, setLetterStatuses] = useState<Record<string, LetterStatus>>({});

  useEffect(() => {
    const player = getDailyPlayer('wordle');
    const word = normalizeForWordle(player.name);
    setTargetWord(word);
    setPlayerName(player.fullName);
    setDailyNumber(getDailyNumber());

    // Restore state
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const state: SavedState = JSON.parse(saved);
        if (isSameDay(state.date)) {
          setRows(state.rows);
          setCurrentRowIndex(state.currentRow);
          setSolved(state.solved);
          setGameOver(state.solved || state.currentRow >= MAX_ATTEMPTS);

          // Rebuild letter statuses
          const statuses: Record<string, LetterStatus> = {};
          for (const row of state.rows) {
            if (!row.submitted) continue;
            for (const letter of row.letters) {
              const current = statuses[letter.char];
              if (letter.status === 'correct') {
                statuses[letter.char] = 'correct';
              } else if (letter.status === 'present' && current !== 'correct') {
                statuses[letter.char] = 'present';
              } else if (!current) {
                statuses[letter.char] = 'absent';
              }
            }
          }
          setLetterStatuses(statuses);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const saveState = useCallback((newRows: WordleRow[], rowIndex: number, isSolved: boolean) => {
    const state: SavedState = {
      date: getTodayString(),
      rows: newRows,
      solved: isSolved,
      currentRow: rowIndex,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, []);

  const handleKey = useCallback((key: string) => {
    if (gameOver || !targetWord) return;
    if (currentInput.length < targetWord.length) {
      setCurrentInput(prev => prev + key);
    }
  }, [gameOver, targetWord, currentInput.length]);

  const handleDelete = useCallback(() => {
    if (gameOver) return;
    setCurrentInput(prev => prev.slice(0, -1));
  }, [gameOver]);

  const handleEnter = useCallback(() => {
    if (gameOver || !targetWord) return;
    if (currentInput.length !== targetWord.length) {
      setShakeRow(currentRowIndex);
      setTimeout(() => setShakeRow(-1), 400);
      return;
    }

    const result = evaluateGuess(currentInput, targetWord);
    const newRows = [...rows, result];
    setRows(newRows);

    // Update letter statuses
    const newStatuses = { ...letterStatuses };
    for (const letter of result.letters) {
      const current = newStatuses[letter.char];
      if (letter.status === 'correct') {
        newStatuses[letter.char] = 'correct';
      } else if (letter.status === 'present' && current !== 'correct') {
        newStatuses[letter.char] = 'present';
      } else if (!current) {
        newStatuses[letter.char] = 'absent';
      }
    }
    setLetterStatuses(newStatuses);

    const isSolved = currentInput === targetWord;
    const nextRow = currentRowIndex + 1;
    const isOver = isSolved || nextRow >= MAX_ATTEMPTS;

    setCurrentRowIndex(nextRow);
    setCurrentInput('');
    if (isSolved) setSolved(true);
    if (isOver) setGameOver(true);

    saveState(newRows, nextRow, isSolved);
  }, [gameOver, targetWord, currentInput, rows, currentRowIndex, letterStatuses, saveState]);

  // Keyboard event handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        handleEnter();
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleKey, handleDelete, handleEnter]);

  const shareResults = () => {
    const emojis = rows.map(row =>
      row.letters.map(l => {
        if (l.status === 'correct') return '🟩';
        if (l.status === 'present') return '🟨';
        return '⬛';
      }).join('')
    ).join('\n');
    const text = `Futbol Games - Wordle #${dailyNumber}\n${solved ? `${rows.length}/${MAX_ATTEMPTS}` : 'X/' + MAX_ATTEMPTS}\n\n${emojis}\n\nfutbol-games.vercel.app`;
    navigator.clipboard.writeText(text);
  };

  if (!targetWord) return null;

  const wordLength = targetWord.length;

  return (
    <GameLayout game={GAME_INFO} dailyNumber={dailyNumber}>
      {/* Hint */}
      <div className="text-center mb-6">
        <p className="text-zinc-400 text-sm">
          Apellido de {wordLength} letras
        </p>
      </div>

      {/* Grid */}
      <div className="flex flex-col items-center gap-1.5 mb-8">
        {Array.from({ length: MAX_ATTEMPTS }).map((_, rowIdx) => {
          const isSubmitted = rowIdx < rows.length;
          const isCurrent = rowIdx === currentRowIndex && !gameOver;
          const row = isSubmitted ? rows[rowIdx] : null;
          const isShaking = shakeRow === rowIdx;

          return (
            <div
              key={rowIdx}
              className={`flex gap-1.5 ${isShaking ? 'animate-shake' : ''}`}
            >
              {Array.from({ length: wordLength }).map((_, colIdx) => {
                let char = '';
                let colorClass = 'bg-zinc-900 border-zinc-700';

                if (row) {
                  // Submitted row
                  char = row.letters[colIdx]?.char || '';
                  colorClass = cellColors[row.letters[colIdx]?.status || 'absent'];
                } else if (isCurrent && colIdx < currentInput.length) {
                  // Current input
                  char = currentInput[colIdx];
                  colorClass = 'bg-zinc-800 border-zinc-500';
                }

                return (
                  <div
                    key={colIdx}
                    className={`
                      w-[48px] h-[52px] sm:w-[56px] sm:h-[60px]
                      flex items-center justify-center
                      border-2 rounded-lg
                      text-xl sm:text-2xl font-black uppercase
                      transition-all duration-200
                      ${colorClass}
                      ${row ? 'animate-flip' : ''}
                    `}
                    style={row ? { animationDelay: `${colIdx * 100}ms` } : undefined}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Game Over */}
      {gameOver && (
        <div className="mb-6 animate-slide-up">
          <div className={`rounded-2xl border p-6 text-center ${
            solved
              ? 'bg-green-950/30 border-green-800'
              : 'bg-red-950/30 border-red-800'
          }`}>
            {solved ? (
              <>
                <div className="text-2xl mb-1">🎉</div>
                <h3 className="text-lg font-bold text-green-400 mb-1">¡Excelente!</h3>
                <p className="text-sm text-zinc-400">
                  Adivinaste a <span className="text-white font-bold">{playerName}</span> en {rows.length} intento{rows.length !== 1 ? 's' : ''}
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl mb-1">😔</div>
                <h3 className="text-lg font-bold text-red-400 mb-1">No pudiste adivinar</h3>
                <p className="text-sm text-zinc-400">
                  La palabra era <span className="text-white font-bold">{targetWord}</span> ({playerName})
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
        </div>
      )}

      {/* Keyboard */}
      <Keyboard
        onKey={handleKey}
        onEnter={handleEnter}
        onDelete={handleDelete}
        letterStatuses={letterStatuses}
        disabled={gameOver}
      />
    </GameLayout>
  );
}
