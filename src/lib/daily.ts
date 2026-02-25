import { Player, GameType } from './types';
import { players, getWordlePlayers, getCareerPathPlayers } from './players';

/**
 * Deterministic hash function for seeding daily challenges.
 * Same date + gameType always produces same result.
 */
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Get today's date string in YYYY-MM-DD format (UTC).
 */
export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Get the daily player for a specific game type.
 * Uses deterministic seeding so all users get the same challenge.
 */
export function getDailyPlayer(gameType: GameType, dateStr?: string): Player {
  const date = dateStr || getTodayString();
  const seed = hashCode(`futbol-games-${date}-${gameType}`);

  let eligible: Player[];
  switch (gameType) {
    case 'wordle':
      eligible = getWordlePlayers();
      break;
    case 'career-path':
      eligible = getCareerPathPlayers();
      break;
    default:
      eligible = players;
  }

  return eligible[seed % eligible.length];
}

/**
 * Get the daily challenge number (days since launch).
 */
export function getDailyNumber(dateStr?: string): number {
  const date = dateStr || getTodayString();
  const launch = new Date('2026-02-25');
  const current = new Date(date);
  return Math.floor((current.getTime() - launch.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

/**
 * Check if a localStorage key's saved date matches today.
 * Used to detect if the user already played today.
 */
export function isSameDay(savedDate: string): boolean {
  return savedDate === getTodayString();
}
