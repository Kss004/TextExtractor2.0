import './globals.css';
import { Inter } from 'next/font/google';
import { Analytics } from "@vercel/analytics/react"

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'TextExtractor 2.0',
  description: 'Extract text from Images, PDFs, and PPTs with ease',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <header className="bg-[#44475a] shadow">
          <div className="container mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-[#bd93f9]">TextExtractor 2.0</h1>
          </div>
        </header>
        <main className="flex-1">
          {children}
        </main>
        <footer className="bg-[#44475a] border-t mt-8">
          <div className="container mx-auto px-4 py-8 text-center text-sm text-[#6272a4]">
            © {new Date().getFullYear()} TextExtractor 2.0. All rights reserved.
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
