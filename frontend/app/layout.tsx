import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../styles/globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Listicle - Create and Share Amazing Lists',
  description: 'Create, share, and discover amazing listicles on any topic',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen bg-gray-50">
          {children}
        </main>
        <footer className="bg-gray-900 text-white py-8">
          <div className="container-custom">
            <div className="text-center">
              <p>&copy; 2024 Listicle. Create and share amazing lists.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
