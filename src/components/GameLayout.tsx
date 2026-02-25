'use client';

import Link from 'next/link';
import { GameInfo } from '@/lib/types';

interface GameLayoutProps {
  game: GameInfo;
  dailyNumber: number;
  children: React.ReactNode;
}

export default function GameLayout({ game, dailyNumber, children }: GameLayoutProps) {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm font-medium">Inicio</span>
          </Link>
          <div className="text-center">
            <h1 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>{game.icon}</span>
              <span>{game.nameEs}</span>
            </h1>
          </div>
          <div className="text-xs text-zinc-500 font-mono">
            #{dailyNumber}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        {children}
      </main>
    </div>
  );
}
