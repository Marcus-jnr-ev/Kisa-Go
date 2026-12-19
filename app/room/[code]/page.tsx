'use client';

import React, { use, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, RefreshCw, AlertTriangle } from 'lucide-react';
import { persistRoomSession } from '@/lib/game/session';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGameRoom } from '@/lib/game/useGameRoom';
import { LobbyView } from '@/components/game/LobbyView';
import { QuestionView } from '@/components/game/QuestionView';
import { RevealView } from '@/components/game/RevealView';
import { FinalView } from '@/components/game/FinalView';

interface RoomPageProps {
  params: Promise<{ code: string }>;
}

export default function RoomPage({ params }: RoomPageProps) {
  const { code } = use(params);
  const room = useGameRoom(code);

  useEffect(() => {
    if (room.tournament?.id && room.currentPlayer?.id) {
      persistRoomSession(room.tournament.id, room.currentPlayer.id);
    }
  }, [room.tournament?.id, room.currentPlayer?.id]);

  if (room.loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] p-4 text-white">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="w-8 h-8 text-brand-hover animate-spin" />
          <p className="text-sm font-semibold text-slate-300">
            Connecting to Kisa Go Room <span className="font-mono text-brand-hover">{code.toUpperCase()}</span>...
          </p>
        </div>
      </main>
    );
  }

  if (room.error || !room.tournament) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#0B1020] p-4 text-white">
        <div className="w-full max-w-md space-y-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <Card className="space-y-4 border border-rose-500/40 bg-[#141B2D] text-center text-white">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto" />
            <h1 className="text-xl font-bold text-white">Room Access Error</h1>
            <p className="text-xs text-slate-400">
              {room.error || 'Unable to join or locate tournament room.'}
            </p>
            <Link href="/join" className="block pt-2">
              <Button variant="secondary" size="md" className="w-full">
                Try Another Code
              </Button>
            </Link>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#0B1020] p-4 text-white sm:p-6">
      {/* Background ambient gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand/15 via-brand/10 to-blue-500/10 blur-[120px] pointer-events-none -z-10" />

      {/* Header Bar */}
      <header className="mx-auto mb-4 flex w-full max-w-md items-center justify-between border-b border-white/10 py-2 pb-3">
        <Link href="/" className="flex items-center" aria-label="Kisa Go home">
          <Image
            src="/kisa-go-logo-dark.png"
            alt="Kisa Go"
            width={200}
            height={76}
            className="h-9 w-auto"
          />
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <span>Room:</span>
          <span className="font-mono tabular-nums font-bold text-brand-hover tracking-wider">{room.tournament.code}</span>
        </div>
      </header>

      {/* View Dispatcher */}
      <div className="flex-1 flex flex-col justify-center py-2">
        {room.gameState === 'lobby' && (
          <LobbyView
            tournament={room.tournament}
            players={room.players}
            currentPlayer={room.currentPlayer}
            questionCount={room.tournament.question_count}
            questionDurationSeconds={room.tournament.question_duration_seconds}
            maxPlayers={room.tournament.max_players}
            onStartGame={room.handleStartGame}
          />
        )}

        {room.gameState === 'active_question' && room.currentQuestion && (
          <QuestionView
            question={room.currentQuestion}
            questionCount={room.tournament.question_count}
            questionDurationSeconds={room.tournament.question_duration_seconds}
            endsAt={room.tournament.current_question_ends_at}
            secondsLeft={room.secondsLeft}
            myAnswer={room.myAnswer}
            submittingAnswer={room.submittingAnswer}
            onSubmitAnswer={room.handleSubmitAnswer}
          />
        )}

        {room.gameState === 'question_reveal' && room.currentQuestion && (
          <RevealView
            question={room.currentQuestion}
            questionCount={room.tournament.question_count}
            myAnswer={room.myAnswer}
            leaderboard={room.leaderboard}
            revealSecondsLeft={room.revealSecondsLeft}
          />
        )}

        {room.gameState === 'completed' && (
          <FinalView
            leaderboard={room.leaderboard}
            tournamentName={room.tournament.name}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="mx-auto mt-4 w-full max-w-md border-t border-white/10 py-3 text-center text-[11px] text-slate-400">
        {room.currentPlayer ? (
          <span>Playing as <strong className="text-slate-300">{room.currentPlayer.nickname}</strong></span>
        ) : (
          <span>Connecting to session...</span>
        )}
      </footer>
    </main>
  );
}
