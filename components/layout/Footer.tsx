'use client';

import { usePathname } from 'next/navigation';

export function Footer() {
  const pathname = usePathname();

  // Hide global footer on pages with a focused layout
  if (
    pathname === '/' ||
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/leaderboard') ||
    pathname?.startsWith('/room')
  ) {
    return null;
  }

  return (
    <footer className="border-t border-[#E8EAED] bg-[#F3F7FB]/95 text-[#5F6368] backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-sm text-[#5F6368] sm:flex-row sm:text-left sm:px-6 lg:px-8">
        <p>Kisa Go © {new Date().getFullYear()} — Built for fast, competitive learning.</p>
        <div className="flex items-center gap-4">
          <a href="/auth/signup" className="transition-colors hover:text-sky-700">Get started</a>
          <a href="/wallet" className="transition-colors hover:text-sky-700">Wallet</a>
        </div>
      </div>
    </footer>
  );
}
