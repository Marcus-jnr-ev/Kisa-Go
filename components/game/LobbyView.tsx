'use client';

import React, { useState } from 'react';
import { Copy, Check, Crown, Users, Play, ShieldAlert, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tournament, Player } from '@/lib/game/types';

interface LobbyViewProps {
  tournament: Tournament;
  players: Player[];
  currentPlayer: Player | null;
  questionCount: number;
  questionDurationSeconds: number;
  maxPlayers: number;
  onStartGame: () => Promise<void>;
}

export const LobbyView: React.FC<LobbyViewProps> = ({
  tournament,
  players,
  currentPlayer,
  questionCount,
  questionDurationSeconds,
  maxPlayers,
  onStartGame,
}) => {
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);

  const isHost = currentPlayer?.is_host ?? false;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(tournament.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = async () => {
    setStarting(true);
    try {
      await onStartGame();
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
      {/* Tournament Info & Code Card */}
      <Card className="space-y-4 border border-white/10 bg-[#141B2D] text-center text-white">
        <Badge variant="brand" className="mx-auto">
          <Sparkles className="w-3.5 h-3.5" /> Lobby — Waiting Room
        </Badge>
        
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {tournament.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Share the room code with up to {maxPlayers - 1} other players
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 text-xs">
          <Badge variant="blue">{questionCount} questions</Badge>
          <Badge variant="amber">{questionDurationSeconds}s per question</Badge>
          <Badge variant="blue">Up to {maxPlayers} players</Badge>
        </div>

        {/* Room Code Display */}
        <div className="flex flex-col items-center space-y-2 rounded-2xl border border-white/10 bg-[#0B1020] p-4">
          <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
            Room Code
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums text-3xl font-black tracking-widest text-brand-hover">
              {tournament.code}
            </span>
            <button
              onClick={handleCopyCode}
              className="p-2.5 rounded-xl bg-brand/20 hover:bg-brand/30 text-brand-hover border border-brand/40 transition-colors"
              title="Copy Room Code"
            >
              {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>
          {copied && <span className="text-xs text-emerald-400 font-medium">Copied to clipboard!</span>}
        </div>
      </Card>

      {/* Players List Card */}
      <Card className="space-y-4 border border-white/10 bg-[#141B2D] text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-hover" />
            <h2 className="text-base font-bold text-white">Players</h2>
          </div>
          <Badge variant="blue" className="font-mono tabular-nums">
            {players.length} / {maxPlayers} Joined
          </Badge>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {players.map((p) => {
            const isMe = p.user_id === currentPlayer?.user_id;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  isMe
                    ? 'border-[#FF5A00] bg-[#FFF4ED] text-[#212226]'
                    : 'border-white/10 bg-[#0B1020] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-slate-200">
                    {p.nickname.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-semibold text-sm">
                    {p.nickname} {isMe && <span className="text-xs text-brand-hover font-normal">(You)</span>}
                  </span>
                </div>

                {p.is_host && (
                  <Badge variant="amber" className="gap-1">
                    <Crown className="w-3 h-3 text-amber-400" /> Host
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Host Controls / Waiting State */}
      <div className="pt-2">
        {isHost ? (
          <Button
            variant="primary"
            size="lg"
            className="w-full text-base py-3.5 group"
            onClick={handleStart}
            disabled={starting}
          >
            <Play className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
            {starting ? 'Starting Tournament...' : 'Start Tournament'}
          </Button>
        ) : (
          <Card className="border border-white/10 bg-[#141B2D] py-4 text-center text-white">
            <div className="flex items-center justify-center gap-2 text-slate-400 text-sm">
              <ShieldAlert className="w-4 h-4 text-amber-400 animate-pulse" />
              Waiting for host to start the game...
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
