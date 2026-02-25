import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Trayectoria - Futbol Games',
  description: 'Adiviná el jugador de fútbol por los clubes de su carrera. Se revela un club por intento.',
};

export default function CareerPathLayout({ children }: { children: React.ReactNode }) {
  return children;
}
