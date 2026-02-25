import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wordle Futbolero - Futbol Games',
  description: 'Adiviná el apellido del jugador de fútbol letra por letra. 6 intentos estilo Wordle.',
};

export default function WordleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
