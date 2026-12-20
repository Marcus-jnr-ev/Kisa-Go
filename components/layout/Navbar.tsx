'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === '/auth/signin' || pathname === '/auth/signup';

  // Hide global navigation where the page has its own focused layout.
  if (
    pathname === '/' ||
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/room') ||
    pathname?.startsWith('/join') ||
    pathname?.startsWith('/create') ||
    pathname?.startsWith('/leaderboard') ||
    pathname?.startsWith('/wallet') ||
    pathname?.startsWith('/profile')
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8EAED] bg-[#F3F7FB]/95 text-[#212226] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center transition-opacity hover:opacity-90" aria-label="Kisa Go home">
          <Image
            src="/kisa-go-logo.png"
            alt="Kisa Go — Study together. Think fast. Win."
            width={200}
            height={76}
            className="h-10 w-auto"
          />
        </Link>

        {!isAuthPage && (
          <nav className="hidden items-center gap-6 text-sm text-zinc-600 md:flex">
            <Link href="/create" className="transition-colors hover:text-sky-700">Create</Link>
            <Link href="/join" className="transition-colors hover:text-sky-700">Join</Link>
            <Link href="/wallet" className="transition-colors hover:text-sky-700">Wallet</Link>
          </nav>
        )}

        <div className="flex items-center gap-2">
          <Link href="/auth/signin" className="hidden text-sm font-medium text-[#5F6368] transition-colors hover:text-[#212226] sm:inline-flex">
            Sign in
          </Link>
          {pathname !== '/auth/signin' && pathname !== '/auth/signup' && (
            <Link href="/auth/signup">
              <Button variant="primary" size="sm" className="bg-[#FF5A00] hover:bg-[#E04F00] shadow-[#FF5A00]/25">
                <Sparkles className="h-3.5 w-3.5" />
                Start free
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
