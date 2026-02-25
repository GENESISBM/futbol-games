export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';
export type Foot = 'Derecho' | 'Izquierdo' | 'Ambidiestro';

export interface CareerEntry {
  club: string;
  startYear: number;
  endYear: number | null;
}

export interface Player {
  id: number;
  name: string;
  fullName: string;
  nationality: string;
  continent: string;
  position: Position;
  age: number;
  currentTeam: string;
  league: string;
  careerHistory: CareerEntry[];
  shirtNumber: number;
  foot: Foot;
  height: number;
  birthDate: string;
  achievements: string[];
}

export type GameType =
  | 'who-are-ya'
  | 'wordle'
  | 'career-path'
  | 'tiki-taka-toe'
  | 'connections'
  | 'missing-xi'
  | 'grid';

export interface GameInfo {
  type: GameType;
  nameEs: string;
  nameEn: string;
  icon: string;
  description: string;
  maxAttempts: number;
  color: string;
  available: boolean;
}

export const GAMES: GameInfo[] = [
  {
    type: 'who-are-ya',
    nameEs: '¿Quién Sos?',
    nameEn: 'Who Are Ya?',
    icon: '🔍',
    description: 'Adiviná el jugador por sus atributos. La foto se aclara con cada intento.',
    maxAttempts: 8,
    color: 'bg-green-600',
    available: true,
  },
  {
    type: 'wordle',
    nameEs: 'Wordle Futbolero',
    nameEn: 'Football Wordle',
    icon: '🔤',
    description: 'Adiviná el apellido del jugador letra por letra.',
    maxAttempts: 6,
    color: 'bg-yellow-600',
    available: true,
  },
  {
    type: 'career-path',
    nameEs: 'Trayectoria',
    nameEn: 'Career Path',
    icon: '🛤️',
    description: 'Adiviná el jugador por los clubes de su carrera.',
    maxAttempts: 5,
    color: 'bg-blue-600',
    available: true,
  },
  {
    type: 'tiki-taka-toe',
    nameEs: 'Tiki-Taka-Toe',
    nameEn: 'Tiki-Taka-Toe',
    icon: '⭕',
    description: 'Tres en raya futbolero con criterios cruzados.',
    maxAttempts: 9,
    color: 'bg-purple-600',
    available: false,
  },
  {
    type: 'connections',
    nameEs: 'Conexiones',
    nameEn: 'Connections',
    icon: '🔗',
    description: 'Agrupá 16 items en 4 categorías de fútbol.',
    maxAttempts: 4,
    color: 'bg-orange-600',
    available: false,
  },
  {
    type: 'missing-xi',
    nameEs: 'El 11 Perdido',
    nameEn: 'Missing XI',
    icon: '⚽',
    description: 'Adiviná los 11 titulares de un partido histórico.',
    maxAttempts: 11,
    color: 'bg-red-600',
    available: false,
  },
  {
    type: 'grid',
    nameEs: 'La Grilla',
    nameEn: 'Grid',
    icon: '📊',
    description: 'Grilla con criterios cruzados. Cada celda es un desafío.',
    maxAttempts: 9,
    color: 'bg-cyan-600',
    available: false,
  },
];

export const POSITION_LABELS: Record<Position, string> = {
  GK: 'Portero',
  DEF: 'Defensor',
  MID: 'Mediocampista',
  FWD: 'Delantero',
};

// Who Are Ya attribute match types
export type AttributeMatch = 'correct' | 'wrong';
export type AgeMatch = 'correct' | 'higher' | 'lower';

export interface WhoAreYaResult {
  player: Player;
  nationality: AttributeMatch;
  continent: AttributeMatch;
  league: AttributeMatch;
  team: AttributeMatch;
  position: AttributeMatch;
  age: AgeMatch;
}

// Wordle types
export type LetterStatus = 'correct' | 'present' | 'absent';

export interface WordleLetter {
  char: string;
  status: LetterStatus;
}

export interface WordleRow {
  letters: WordleLetter[];
  submitted: boolean;
}
