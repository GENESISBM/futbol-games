import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '¿Quién Sos? - Futbol Games',
  description: 'Adiviná el jugador de fútbol por sus atributos. La foto se aclara con cada intento. 8 intentos para adivinar.',
};

export default function WhoAreYaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
