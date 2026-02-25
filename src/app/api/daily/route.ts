import { NextRequest, NextResponse } from 'next/server';
import { GameType, GAMES } from '@/lib/types';
import { getDailyPlayer, getDailyNumber, getTodayString } from '@/lib/daily';
import { normalizeForWordle } from '@/lib/players';

/**
 * GET /api/daily?game=who-are-ya
 * Returns the daily challenge metadata for a given game type.
 * Does NOT return the answer directly (to prevent easy cheating).
 *
 * For wordle: returns word length.
 * For career-path: returns number of career clubs.
 * For who-are-ya: returns attribute categories.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const gameType = searchParams.get('game') as GameType | null;

  if (!gameType) {
    // Return all daily challenges summary
    const availableGames = GAMES.filter(g => g.available);
    const challenges = availableGames.map(game => ({
      gameType: game.type,
      nameEs: game.nameEs,
      dailyNumber: getDailyNumber(),
      date: getTodayString(),
    }));
    return NextResponse.json({ challenges, date: getTodayString() });
  }

  const gameInfo = GAMES.find(g => g.type === gameType);
  if (!gameInfo || !gameInfo.available) {
    return NextResponse.json(
      { error: 'Juego no encontrado o no disponible' },
      { status: 404 }
    );
  }

  const player = getDailyPlayer(gameType);
  const dailyNumber = getDailyNumber();

  // Build response based on game type (no spoilers)
  const base = {
    gameType,
    dailyNumber,
    date: getTodayString(),
    maxAttempts: gameInfo.maxAttempts,
  };

  switch (gameType) {
    case 'wordle': {
      const word = normalizeForWordle(player.name);
      return NextResponse.json({
        ...base,
        wordLength: word.length,
        hint: `Apellido de ${word.length} letras`,
      });
    }
    case 'career-path': {
      return NextResponse.json({
        ...base,
        totalClubs: player.careerHistory.length,
        hint: `Jugador con ${player.careerHistory.length} clubes en su carrera`,
      });
    }
    case 'who-are-ya': {
      return NextResponse.json({
        ...base,
        attributes: ['nationality', 'continent', 'league', 'team', 'position', 'age'],
        hint: 'Adiviná el jugador por sus atributos',
      });
    }
    default:
      return NextResponse.json({ ...base });
  }
}
