import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Crown, Medal, Trophy } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/types/database';

type LeaderboardEntry = Database['public']['Functions']['get_global_leaderboard']['Returns'][number];

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/signin?next=%2Fleaderboard');
  }

  const { data, error } = await supabase.rpc('get_global_leaderboard');
  const entries = (data ?? []) as LeaderboardEntry[];

  return (
    <main className="min-h-screen bg-[#F3F7FB] p-4 text-[#212226] sm:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5F6368] transition-colors hover:text-[#212226]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-white px-3 py-1.5 text-xs font-bold text-amber-700">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            All-time rankings
          </span>
        </div>

        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#141B2D] p-6 text-white shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[#FF5A00]/20 blur-3xl" />
          <div className="relative">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#FF5A00]/30 bg-[#FF5A00]/10 px-3 py-1 text-xs font-semibold text-orange-200">
              <Crown className="h-3.5 w-3.5 text-[#FF5A00]" />
              Champions
            </div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Leaderboard</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              See how players rank by points earned across completed tournaments. Wins break ties.
            </p>
          </div>
        </section>

        {error ? (
          <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            The leaderboard could not be loaded. Please refresh to try again.
          </div>
        ) : entries && entries.length > 0 ? (
          <section aria-label="All-time player rankings" className="overflow-hidden rounded-2xl border border-[#E8EAED] bg-white shadow-sm">
            <div className="flex flex-col gap-1 border-b border-[#E8EAED] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <h2 className="font-bold text-[#212226]">Completed tournament history</h2>
              <p className="text-xs text-[#5F6368]">Showing up to 100 players</p>
            </div>

            <div role="table" aria-label="Player rankings">
              <div
                role="row"
                className="hidden grid-cols-[4rem_minmax(0,1fr)_7rem_6rem_6rem] gap-3 bg-[#F3F7FB] px-6 py-3 text-xs font-bold uppercase tracking-wide text-[#5F6368] sm:grid"
              >
                <span role="columnheader">Rank</span>
                <span role="columnheader">Player</span>
                <span role="columnheader" className="text-right">Points</span>
                <span role="columnheader" className="text-right">Wins</span>
                <span role="columnheader" className="text-right">Games</span>
              </div>

              <div role="rowgroup">
                {entries.map((entry) => (
                  <div
                    key={`${entry.player_rank}-${entry.nickname}`}
                    role="row"
                    className={`grid grid-cols-[2.5rem_minmax(0,1fr)_5rem] items-center gap-3 border-b border-[#E8EAED] px-4 py-4 last:border-b-0 sm:grid-cols-[4rem_minmax(0,1fr)_7rem_6rem_6rem] sm:px-6 ${
                      entry.is_current_user ? 'bg-[#FFF4ED]' : 'bg-white'
                    }`}
                  >
                    <span role="cell" className="flex items-center gap-1 font-mono tabular-nums font-bold text-[#5F6368]">
                      {entry.player_rank <= 3 ? (
                        <Medal
                          className={`h-4 w-4 shrink-0 ${
                            entry.player_rank === 1
                              ? 'text-amber-500'
                              : entry.player_rank === 2
                                ? 'text-slate-400'
                                : 'text-orange-700'
                          }`}
                        />
                      ) : null}
                      {entry.player_rank}
                    </span>

                    <span role="cell" className="min-w-0">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-semibold text-[#212226]">{entry.nickname}</span>
                        {entry.is_current_user ? (
                          <span className="shrink-0 rounded-full bg-[#FF5A00]/10 px-2 py-0.5 text-[10px] font-bold text-[#E04F00]">
                            You
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1 block text-xs text-[#5F6368] sm:hidden">
                        {entry.wins.toLocaleString()} wins · {entry.completed_tournaments.toLocaleString()} games
                      </span>
                    </span>

                    <span role="cell" className="text-right font-mono tabular-nums font-bold text-[#212226]">
                      {entry.total_points.toLocaleString()}
                    </span>
                    <span role="cell" className="hidden text-right font-mono tabular-nums text-[#5F6368] sm:block">
                      {entry.wins.toLocaleString()}
                    </span>
                    <span role="cell" className="hidden text-right font-mono tabular-nums text-[#5F6368] sm:block">
                      {entry.completed_tournaments.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-[#E8EAED] bg-white px-6 py-12 text-center shadow-sm">
            <Trophy className="mx-auto h-10 w-10 text-amber-500" />
            <h2 className="mt-4 text-xl font-bold text-[#212226]">No completed games yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6368]">
              Complete a tournament to add your score to the all-time leaderboard.
            </p>
            <Link
              href="/join"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#FF5A00] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#E04F00]"
            >
              Join a tournament
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
