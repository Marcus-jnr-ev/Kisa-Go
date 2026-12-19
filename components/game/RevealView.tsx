'use client';

import React from 'react';
import { CheckCircle2, XCircle, Trophy, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PublicQuestion, PlayerAnswerRecord, LeaderboardEntry } from '@/lib/game/types';

interface RevealViewProps {
  question: PublicQuestion;
  questionCount: number;
  myAnswer: PlayerAnswerRecord | null;
  leaderboard: LeaderboardEntry[];
  revealSecondsLeft: number;
}

export const RevealView: React.FC<RevealViewProps> = ({
  question,
  questionCount,
  myAnswer,
  leaderboard,
  revealSecondsLeft,
}) => {
  const isCorrect = myAnswer?.is_correct ?? false;
  const answered = myAnswer !== null;

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
      {/* Result Status Banner */}
      <Card
        className={`text-center space-y-3 ${
          isCorrect
            ? 'border border-emerald-500/50 bg-[#141B2D]'
            : 'border border-rose-500/50 bg-[#141B2D]'
        }`}
      >
        <div className="flex justify-center">
          {isCorrect ? (
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
              <XCircle className="w-8 h-8 text-rose-400" />
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            {isCorrect ? 'Correct!' : answered ? 'Incorrect' : 'Time Expired!'}
          </h2>
          <p className="text-sm font-bold mt-1">
            {isCorrect ? (
              <span className="text-emerald-400">+100 Points</span>
            ) : (
              <span className="text-slate-400">+0 Points</span>
            )}
          </p>
        </div>

        <div className="pt-2 text-xs text-slate-400">
          Next question starting in <span className="font-mono tabular-nums font-bold text-brand-hover">{revealSecondsLeft}s</span>...
        </div>
      </Card>

      {/* Round Leaderboard */}
      <Card className="space-y-4 border border-white/10 bg-[#141B2D] text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="text-base font-bold text-white">Round Leaderboard</h3>
          </div>
          <Badge variant="brand">
            <Sparkles className="w-3 h-3" /> Question {question.position} of {questionCount}
          </Badge>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {leaderboard.map((entry, rank) => {
            return (
              <div
                key={entry.playerId}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0B1020] p-3"
              >
                <div className="flex items-center gap-3">
                  <span className={`font-mono tabular-nums font-bold text-xs w-5 text-center ${
                    rank === 0 ? 'text-amber-400' : rank === 1 ? 'text-slate-300' : rank === 2 ? 'text-amber-600' : 'text-slate-500'
                  }`}>
                    #{rank + 1}
                  </span>
                  <span className="text-sm font-semibold text-slate-200">
                    {entry.nickname}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {entry.isCorrect !== null && (
                    <span className={`text-xs font-semibold ${entry.isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {entry.isCorrect ? '+100' : '+0'}
                    </span>
                  )}
                  <span className="font-mono tabular-nums font-bold text-sm text-brand-hover">
                    {entry.score} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
