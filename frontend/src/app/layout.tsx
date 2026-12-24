import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'Centro de Estética | Belleza y bienestar',
  description: 'Tratamientos de estética y cuidado personal.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
