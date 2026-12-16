import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'ATELIER — Fashion Administration', description: 'Управление каталогом одежды и складом' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
