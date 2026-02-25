'use client';

import { LetterStatus } from '@/lib/types';

interface KeyboardProps {
  onKey: (key: string) => void;
  onEnter: () => void;
  onDelete: () => void;
  letterStatuses: Record<string, LetterStatus>;
  disabled?: boolean;
}

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
];

const statusColors: Record<LetterStatus | 'unused', string> = {
  correct: 'bg-green-600 border-green-500 text-white',
  present: 'bg-yellow-600 border-yellow-500 text-white',
  absent: 'bg-zinc-800 border-zinc-700 text-zinc-500',
  unused: 'bg-zinc-700 border-zinc-600 text-white hover:bg-zinc-600 active:bg-zinc-500',
};

export default function Keyboard({
  onKey,
  onEnter,
  onDelete,
  letterStatuses,
  disabled = false,
}: KeyboardProps) {
  const handleClick = (key: string) => {
    if (disabled) return;
    if (key === 'ENTER') {
      onEnter();
    } else if (key === '⌫') {
      onDelete();
    } else {
      onKey(key);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto select-none">
      {ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-1 mb-1">
          {row.map(key => {
            const isSpecial = key === 'ENTER' || key === '⌫';
            const status = letterStatuses[key] || 'unused';

            return (
              <button
                key={key}
                onClick={() => handleClick(key)}
                disabled={disabled}
                className={`
                  ${isSpecial ? 'px-3 text-xs font-bold' : 'w-[32px] sm:w-[36px] text-sm font-bold'}
                  h-[46px] sm:h-[52px] rounded-lg border transition-all duration-150
                  ${statusColors[status]}
                  disabled:opacity-40 disabled:cursor-not-allowed
                  active:scale-95
                `}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
