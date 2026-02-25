'use client';

import { useState, useRef, useEffect } from 'react';
import { Player } from '@/lib/types';

interface PlayerSearchProps {
  players: Player[];
  onSelect: (player: Player) => void;
  disabled?: boolean;
  placeholder?: string;
  excludeIds?: number[];
}

export default function PlayerSearch({
  players,
  onSelect,
  disabled = false,
  placeholder = 'Escribí el nombre de un jugador...',
  excludeIds = [],
}: PlayerSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = query.length >= 2
    ? players
        .filter(p => !excludeIds.includes(p.id))
        .filter(p => {
          const q = query.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.fullName.toLowerCase().includes(q) ||
            p.currentTeam.toLowerCase().includes(q)
          );
        })
        .slice(0, 8)
    : [];

  useEffect(() => {
    setSelectedIndex(0);
  }, [filtered.length]);

  const handleSelect = (player: Player) => {
    onSelect(player);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || filtered.length === 0) {
      if (e.key === 'Enter' && filtered.length === 1) {
        handleSelect(filtered[0]);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filtered[selectedIndex]) {
          handleSelect(filtered[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  const flagEmoji = (nationality: string): string => {
    const flags: Record<string, string> = {
      'Argentina': '🇦🇷', 'Brasil': '🇧🇷', 'Francia': '🇫🇷', 'España': '🇪🇸',
      'Alemania': '🇩🇪', 'Inglaterra': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Portugal': '🇵🇹', 'Italia': '🇮🇹',
      'Países Bajos': '🇳🇱', 'Bélgica': '🇧🇪', 'Uruguay': '🇺🇾', 'Colombia': '🇨🇴',
      'Croacia': '🇭🇷', 'Polonia': '🇵🇱', 'Noruega': '🇳🇴', 'Egipto': '🇪🇬',
      'Corea del Sur': '🇰🇷', 'Senegal': '🇸🇳', 'Nigeria': '🇳🇬', 'Ghana': '🇬🇭',
      'Camerún': '🇨🇲', 'Marruecos': '🇲🇦', 'Hungría': '🇭🇺', 'Serbia': '🇷🇸',
      'Suiza': '🇨🇭', 'Dinamarca': '🇩🇰', 'Suecia': '🇸🇪', 'México': '🇲🇽',
      'Estados Unidos': '🇺🇸', 'Canadá': '🇨🇦', 'Japón': '🇯🇵', 'Australia': '🇦🇺',
      'Escocia': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Gales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'Irlanda': '🇮🇪',
      'Austria': '🇦🇹', 'República Checa': '🇨🇿', 'Turquía': '🇹🇷', 'Georgia': '🇬🇪',
      'Eslovenia': '🇸🇮', 'Ucrania': '🇺🇦', 'Chile': '🇨🇱', 'Paraguay': '🇵🇾',
      'Ecuador': '🇪🇨', 'Perú': '🇵🇪', 'Venezuela': '🇻🇪', 'Costa de Marfil': '🇨🇮',
      'Mali': '🇲🇱', 'Guinea': '🇬🇳', 'Gabón': '🇬🇦', 'Congo': '🇨🇩',
    };
    return flags[nationality] || '🏳️';
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setIsOpen(e.target.value.length >= 2);
          }}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          autoComplete="off"
        />
        <svg
          className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      {/* Dropdown */}
      {isOpen && filtered.length > 0 && (
        <div
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden shadow-2xl shadow-black/50 max-h-64 overflow-y-auto"
        >
          {filtered.map((player, i) => (
            <button
              key={player.id}
              onMouseDown={() => handleSelect(player)}
              className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors ${
                i === selectedIndex
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-300 hover:bg-zinc-800/50'
              }`}
            >
              <span className="text-lg">{flagEmoji(player.nationality)}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{player.fullName}</div>
                <div className="text-xs text-zinc-500 truncate">
                  {player.currentTeam} · {player.position}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
