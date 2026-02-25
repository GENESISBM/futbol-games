import { NextRequest, NextResponse } from 'next/server';
import { players } from '@/lib/players';

/**
 * GET /api/players?q=messi&limit=10
 * Search players by name, fullName, or currentTeam.
 * Returns a lightweight list (no careerHistory or achievements to keep payload small).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('q')?.toLowerCase() || '';
  const limit = Math.min(Number(searchParams.get('limit')) || 20, 50);

  let results = players;

  if (query.length >= 2) {
    results = players.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.fullName.toLowerCase().includes(query) ||
      p.currentTeam.toLowerCase().includes(query) ||
      p.nationality.toLowerCase().includes(query)
    );
  }

  const data = results.slice(0, limit).map(p => ({
    id: p.id,
    name: p.name,
    fullName: p.fullName,
    nationality: p.nationality,
    position: p.position,
    age: p.age,
    currentTeam: p.currentTeam,
    league: p.league,
  }));

  return NextResponse.json({ players: data, total: results.length });
}
