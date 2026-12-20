'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Users, LogIn, AlertTriangle, Loader2, Plus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { tournamentEngine } from '@/lib/game/engine';
import { persistRoomSession } from '@/lib/game/session';
import { createClient } from '@/lib/supabase/client';
import { JOIN_TOURNAMENT_COST } from '@/lib/coins/config';

interface TournamentJoinPreview {
  name: string;
  material_name: string | null;
  generation_status: string | null;
  question_count: number;
  question_duration_seconds: number;
  max_players: number;
  players_joined: number;
}

function isTournamentJoinPreview(value: unknown): value is TournamentJoinPreview {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const preview = value as Record<string, unknown>;
  return (
    typeof preview.name === 'string' &&
    (typeof preview.material_name === 'string' || preview.material_name === null) &&
    (typeof preview.generation_status === 'string' || preview.generation_status === null) &&
    typeof preview.question_count === 'number' &&
    typeof preview.question_duration_seconds === 'number' &&
    typeof preview.max_players === 'number' &&
    typeof preview.players_joined === 'number'
  );
}

export default function JoinTournamentPage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<TournamentJoinPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    const code = roomCode.trim().toUpperCase();
    if (code.length !== 6) return;

    let active = true;

    const timeout = setTimeout(async () => {
      try {
        const supabase = createClient();
        const { data, error: lookupError } = await supabase.rpc('get_tournament_join_preview', {
          p_code: code,
        });

        if (!active) return;
        if (lookupError) {
          throw new Error('Unable to check this room code. Please try again.');
        }
        if (!isTournamentJoinPreview(data)) {
          setPreviewError('No open tournament found for this code.');
          return;
        }

        setPreview(data);
      } catch (lookupError: unknown) {
        if (active) {
          console.error('Tournament preview lookup failed:', lookupError);
          setPreviewError(lookupError instanceof Error ? lookupError.message : 'Unable to check this room code.');
        }
      } finally {
        if (active) setPreviewLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [roomCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedCode = roomCode.trim().toUpperCase();
    const trimmedNickname = nickname.trim();

    if (!trimmedCode || trimmedCode.length !== 6) {
      setError('Room code must be exactly 6 characters.');
      return;
    }

    if (!trimmedNickname || trimmedNickname.length < 1 || trimmedNickname.length > 25) {
      setError('Nickname must be between 1 and 25 characters.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await tournamentEngine.joinTournament(trimmedCode, trimmedNickname);
      if (!res.success) {
        setError(res.message);
        return;
      }
      persistRoomSession(res.tournamentId, res.playerId);
      router.push(`/room/${res.code}`);
    } catch (err: unknown) {
      console.error('Join tournament error:', err);
      setError(err instanceof Error ? err.message : 'Failed to join tournament. Please verify the room code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F3F7FB] text-[#212226] flex flex-col items-center justify-center p-4">
      {/* Background ambient gradient glow */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-gradient-to-tr from-blue-600/20 via-sky-400/15 to-sky-400/10 blur-[120px] pointer-events-none -z-10" />

      <div className="w-full max-w-xl space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to Dashboard
        </Link>

        <Card className="space-y-6 border-[#E8EAED] p-8 sm:p-10">
          <div className="text-center space-y-2">
            <Image
              src="/kisa-go-logo.png"
              alt="Kisa Go"
              width={200}
              height={76}
              className="mx-auto mb-4 h-11 w-auto"
            />
            <Badge variant="blue" className="mx-auto border-sky-400/30 bg-sky-50 text-sky-700">
              <Users className="w-3.5 h-3.5" /> Join a Game
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Join Tournament
            </h1>
            <p className="text-xs text-[#5F6368]">
              Enter your room code and nickname to join the live lobby
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Room Code"
              placeholder="e.g. RUSH01"
              value={roomCode}
              onChange={(e) => {
                const nextCode = e.target.value.toUpperCase();
                setPreview(null);
                setPreviewError(null);
                setPreviewLoading(nextCode.trim().length === 6);
                setRoomCode(nextCode);
              }}
              maxLength={6}
              className="uppercase tracking-widest font-mono text-lg font-bold"
              required
            />

            <Input
              label="Your Nickname"
              placeholder="e.g. Sam"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={25}
              required
            />

            {previewLoading && (
              <p className="text-sm text-[#5F6368]" role="status">Looking up tournament details…</p>
            )}
            {previewError && (
              <p className="text-sm text-rose-700" role="status">{previewError}</p>
            )}
            {preview && (
              <div className="space-y-2 rounded-xl border border-[#E8EAED] bg-[#F3F7FB] p-4 text-sm">
                <p className="font-semibold text-[#212226]">{preview.name}</p>
                <p className="text-[#5F6368]">
                  Study material:{' '}
                  <span className="font-medium text-[#212226]">
                    {preview.material_name || 'Not uploaded yet'}
                  </span>
                </p>
                <p className="text-xs text-[#5F6368]">
                  {preview.question_count} questions · {preview.question_duration_seconds}s each ·{' '}
                  {preview.players_joined}/{preview.max_players} players
                  {preview.generation_status === 'failed'
                    ? ' · Host needs to retry question generation'
                    : preview.generation_status !== 'ready' && ' · Questions are still being prepared'}
                </p>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <p className="text-xs text-rose-400">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full py-3.5 font-bold"
              disabled={submitting || previewLoading || !preview}
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Joining Room…</>
              ) : (
                <><LogIn className="w-4 h-4" /> Join Tournament · {JOIN_TOURNAMENT_COST} coin</>
              )}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-[#5F6368]">
          Want to host instead?{' '}
          <Link href="/create" className="inline-flex items-center gap-1 font-semibold text-sky-700 transition-colors hover:text-sky-800">
            <Plus className="h-4 w-4" /> Create a tournament
          </Link>
        </p>
      </div>
    </main>
  );
}
