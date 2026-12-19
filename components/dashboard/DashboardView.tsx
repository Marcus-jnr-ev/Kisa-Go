'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  CircleHelp,
  Crown,
  Gamepad2,
  Hand,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Settings,
  Trophy,
  Wallet,
  X,
} from 'lucide-react';
import { CoinIcon } from '@/components/coins/CoinIcon';
import { createClient } from '@/lib/supabase/client';

export interface DashboardTournament {
  tournament_id: string;
  name: string;
  code: string;
  status: string;
  score?: number;
  created_at: string;
}

export interface DashboardStats {
  total_tournaments: number;
  total_points: number;
  questions_answered: number;
  correct_answers: number;
  accuracy: number;
  completed_tournaments: number;
  wins: number;
  win_rate: number;
  wallet_balance: number;
  upcoming_tournaments: DashboardTournament[];
  recent_games: DashboardTournament[];
}

// Sidebar Navigation (Profile removed to avoid replication with header avatar)
const sidebarNavigation = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/join', label: 'Tournaments', icon: Trophy },
  { href: '/wallet', label: 'My Wallet', icon: Wallet },
  { href: '/create', label: 'Study Materials', icon: BookOpen },
  { href: '#leaderboard', label: 'Leaderboard', icon: Crown },
];

export function DashboardView({
  displayName,
  stats,
  loadError,
}: {
  displayName: string;
  stats: DashboardStats;
  loadError: string | null;
}) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const firstName = displayName.trim().split(/\s+/)[0] || 'Samuel';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const totalPoints = stats.total_points ?? 0;
  const completedTournaments = stats.completed_tournaments ?? 0;
  const questionsAnswered = stats.questions_answered ?? 0;
  const correctAnswers = stats.correct_answers ?? 0;
  const wins = stats.wins ?? 0;
  const winRatePercent = stats.win_rate ?? 0;
  const coinBalance = stats.wallet_balance ?? 0;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Continue redirect even if network drops
    }
    router.replace('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F3F7FB] text-[#212226] lg:flex">
      {/* ─────────────────────────────────────────────────────────────
          SIDEBAR (MATCHING ATTACHED IMAGE)
          - Brand logo
          - Nav: Dashboard (active), Tournaments, My Wallet, Study Materials, Leaderboard
          - Profile removed (as requested by user)
          - Bottom: Settings, Log out
         ───────────────────────────────────────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-zinc-200 bg-white px-4 py-6 lg:flex">
        {/* Brand Logo */}
        <Link href="/dashboard" className="mb-8 flex items-center gap-3 px-2 transition-opacity hover:opacity-90">
          <Image
            src="/kisa-go-logo.png"
            alt="Kisa Go"
            width={200}
            height={76}
            className="h-10 w-auto"
          />
        </Link>

        {/* Navigation Items */}
        <nav aria-label="Main sidebar" className="space-y-1.5">
          {sidebarNavigation.map(({ href, label, icon: Icon }) => {
            const isActive = label === 'Dashboard';
            return (
              <Link
                key={label}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#FF5A00] text-white shadow-lg shadow-[#FF5A00]/30'
                    : 'text-[#5F6368] hover:bg-brand-soft hover:text-brand-hover'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#5F6368]'}`} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Sidebar: Settings & Log out */}
        <div className="mt-auto space-y-1 border-t border-[#E8EAED] pt-4">
          <Link
            href="/profile"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5F6368] transition hover:bg-brand-soft hover:text-brand-hover"
          >
            <Settings className="h-4 w-4 text-[#5F6368]" />
            <span>Settings</span>
          </Link>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5F6368] transition hover:bg-brand-soft hover:text-rose-600 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{signingOut ? 'Logging out…' : 'Log out'}</span>
          </button>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT AREA
         ───────────────────────────────────────────────────────────── */}
      <div className="min-w-0 flex-1 lg:pl-[240px]">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-xl sm:px-8 lg:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <Image
              src="/kisa-go-logo.png"
              alt="Kisa Go"
              width={200}
              height={76}
              className="h-8 w-auto"
            />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/wallet"
              className="flex items-center gap-1.5 rounded-full border border-[#FF5A00]/30 bg-[#141B2D] px-3 py-1 text-xs font-bold text-amber-300"
            >
              <CoinIcon className="h-4 w-4 text-amber-300" />
              <span className="font-mono tabular-nums">{coinBalance.toLocaleString()}</span>
            </Link>
            <Link
              href="/profile"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5A00] to-[#E04F00] text-xs font-bold text-white shadow-md shadow-[#FF5A00]/30"
            >
              {firstName.charAt(0).toUpperCase()}
            </Link>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:text-zinc-900"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="border-b border-zinc-200 bg-white p-4 lg:hidden">
            <nav className="space-y-1">
              {sidebarNavigation.map(({ href, label, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
                >
                  <Icon className="h-4 w-4 text-[#FF5A00]" />
                  <span>{label}</span>
                </Link>
              ))}
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
              >
                <Settings className="h-4 w-4 text-[#FF5A00]" />
                <span>Settings</span>
              </Link>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-zinc-100"
              >
                <LogOut className="h-4 w-4" />
                <span>Log out</span>
              </button>
            </nav>
          </div>
        )}

        {/* Desktop Header & Content Body */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          {/* Header Row: Greeting & Top Right Controls */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-black text-zinc-900 sm:text-3xl">
                {greeting}, {firstName}{' '}
                <Hand
                  className="inline h-5 w-5 align-[-0.2em] text-amber-300 sm:h-6 sm:w-6"
                  aria-hidden="true"
                />
              </h1>
              <p className="mt-1 text-sm font-medium text-[#5F6368]">
                Keep going! You&apos;re doing great!
              </p>
            </div>

            {/* Top-Right: Coins balance dropdown & Avatar button */}
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                href="/wallet"
                className="group flex items-center gap-2 rounded-2xl border border-[#1B253D] bg-[#141B2D] px-4 py-2 text-sm font-bold text-white transition-all hover:border-[#FF5A00]/60 hover:bg-[#1A233A]"
                title="View your wallet balance and coin transactions"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400/20 text-xs text-amber-300">
                  <CoinIcon className="h-4 w-4" />
                </span>
                <span className="font-mono tabular-nums">{coinBalance.toLocaleString()} coins</span>
                <ChevronDown className="h-4 w-4 text-[#94A3B8] transition-transform group-hover:translate-y-0.5" />
              </Link>

              <Link
                href="/profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FF5A00]/40 bg-gradient-to-br from-[#FF5A00] via-[#E04F00] to-[#3b82f6] text-sm font-black text-white shadow-lg shadow-[#FF5A00]/30 transition-all hover:scale-105 hover:border-[#FF5A00]"
                title={`Profile: ${displayName}`}
                aria-label="Open profile"
              >
                {firstName.charAt(0).toUpperCase()}
              </Link>
            </div>
          </div>

          {loadError && (
            <div role="alert" className="mb-6 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
              <CircleHelp className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{loadError}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-5 text-[#212226] shadow-sm transition hover:border-[#FF5A00]/40">
              <div className="flex items-center justify-between text-sm font-semibold text-[#5F6368]">
                <span>Total Points</span>
                <Trophy className="h-5 w-5 text-amber-500" />
              </div>
              <div className="mt-3 font-mono tabular-nums text-3xl font-black text-[#212226]">{totalPoints.toLocaleString()}</div>
              <div className="mt-3 text-xs text-[#5F6368]">
                {correctAnswers.toLocaleString()} correct of {questionsAnswered.toLocaleString()} answered
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-5 text-[#212226] shadow-sm transition hover:border-[#FF5A00]/40">
              <div className="flex items-center justify-between text-sm font-semibold text-[#5F6368]">
                <span>Completed Tournaments</span>
                <Monitor className="h-5 w-5 text-brand-secondary" />
              </div>
              <div className="mt-3 font-mono tabular-nums text-3xl font-black text-[#212226]">{completedTournaments.toLocaleString()}</div>
              <div className="mt-3 text-xs text-[#5F6368]">
                {stats.total_tournaments.toLocaleString()} tournaments played
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-5 text-[#212226] shadow-sm transition hover:border-[#FF5A00]/40">
              <div className="flex items-center justify-between text-sm font-semibold text-[#5F6368]">
                <span>Answer Accuracy</span>
                <CircleHelp className="h-5 w-5 text-brand-secondary" />
              </div>
              <div className="mt-3 font-mono tabular-nums text-3xl font-black text-[#212226]">{stats.accuracy}%</div>
              <div className="mt-3 text-xs text-[#5F6368]">
                {correctAnswers.toLocaleString()} correct of {questionsAnswered.toLocaleString()} answered
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-5 text-[#212226] shadow-sm transition hover:border-[#FF5A00]/40">
              <div className="flex items-center justify-between text-sm font-semibold text-[#5F6368]">
                <span>Win Rate</span>
                <Crown className="h-5 w-5 text-amber-500" />
              </div>
              <div className="mt-3 font-mono tabular-nums text-3xl font-black text-[#212226]">{winRatePercent}%</div>
              <div className="mt-3 text-xs text-[#5F6368]">
                {wins.toLocaleString()} wins from {completedTournaments.toLocaleString()} completed
              </div>
            </div>
          </div>

          {/* Tournament actions and upcoming games */}
          <div className="mt-6 grid gap-5 lg:grid-cols-12">
            {/* Join a Tournament */}
            {!bannerDismissed && (
              <div className="relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm lg:col-span-4">
                <button
                  onClick={() => setBannerDismissed(true)}
                  className="absolute right-4 top-4 rounded-full p-1.5 text-[#5F6368] transition hover:bg-[#F3F7FB] hover:text-[#212226]"
                  aria-label="Dismiss banner"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="relative z-10 flex h-full flex-col gap-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                    <Gamepad2 className="h-6 w-6" />
                  </div>
                  <div className="space-y-3">
                    <h2 className="text-xl font-black text-[#212226]">
                      Join a Tournament
                    </h2>
                    <p className="text-sm text-[#5F6368]">
                      Enter a room code and compete with other students.
                    </p>
                  </div>
                  <Link
                    href="/join"
                    className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                  >
                    Join a tournament <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}

            {/* Create a Tournament */}
            <div className={`relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm ${bannerDismissed ? 'lg:col-span-6' : 'lg:col-span-4'}`}>
              <div className="flex h-full flex-col gap-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div className="space-y-3">
                  <h2 className="text-xl font-black text-[#212226]">Create a Tournament</h2>
                  <p className="text-sm text-[#5F6368]">
                    Turn your study materials into a live quiz for your group.
                  </p>
                </div>
                <Link
                  href="/create"
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  Create a tournament <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Upcoming Tournaments */}
            <div className={`rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm ${bannerDismissed ? 'lg:col-span-6' : 'lg:col-span-4'}`}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#212226]">Your Tournaments</h2>
                <Link href="/join" className="text-xs font-semibold text-brand-hover transition hover:text-brand">
                  View all
                </Link>
              </div>

              <div className="space-y-4">
                {stats.upcoming_tournaments.length ? stats.upcoming_tournaments.map((tournament) => (
                  <Link
                    key={tournament.tournament_id}
                    href={`/room/${tournament.code}`}
                    className="group flex items-center gap-3.5 rounded-xl border border-[#E8EAED] p-2.5 transition hover:border-[#FF5A00]/40 hover:shadow-sm"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-hover">
                      <Gamepad2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-[#212226] group-hover:text-brand-hover">
                        {tournament.name}
                      </div>
                      <div className="text-xs capitalize text-[#5F6368]">
                        Room: {tournament.code} · {tournament.status === 'active' ? 'In progress' : 'Lobby'}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#5F6368] transition-transform group-hover:translate-x-1 group-hover:text-brand-hover" />
                  </Link>
                )) : (
                  <p className="rounded-xl border border-dashed border-[#DADCE0] px-4 py-6 text-center text-sm text-[#5F6368]">
                    You have no active tournaments right now.
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
