'use client';

import React from 'react';
import { CheckCircle2, Lock, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QuestionTimer } from '@/components/game/QuestionTimer';
import { PublicQuestion, PlayerAnswerRecord } from '@/lib/game/types';

interface QuestionViewProps {
  question: PublicQuestion;
  questionCount: number;
  questionDurationSeconds: number;
  endsAt: string | null;
  secondsLeft: number;
  myAnswer: PlayerAnswerRecord | null;
  submittingAnswer: boolean;
  onSubmitAnswer: (optionIndex: number) => Promise<void>;
}

export const QuestionView: React.FC<QuestionViewProps> = ({
  question,
  questionCount,
  questionDurationSeconds,
  endsAt,
  secondsLeft,
  myAnswer,
  submittingAnswer,
  onSubmitAnswer,
}) => {
  const optionLabels = ['A', 'B', 'C', 'D'];
  const hasAnswered = myAnswer !== null;
  const isUrgent = secondsLeft <= 5 && secondsLeft > 0;

  return (
    <div className="w-full max-w-md mx-auto space-y-5 animate-fade-in">
      {/* Question Header & Timer */}
      <Card className="space-y-4 border border-white/10 bg-[#141B2D] text-white">
        <div className="flex items-center justify-between">
          <Badge variant="brand">
            Question {question.position} of {questionCount}
          </Badge>
          {hasAnswered && (
            <Badge variant="brand" className="gap-1 text-emerald-300 border-emerald-500/40 bg-emerald-500/10">
              <CheckCircle2 className="w-3 h-3" /> Answered
            </Badge>
          )}
        </div>

        {/* Circular Timer + Question */}
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <QuestionTimer
              endsAt={endsAt}
              totalSeconds={questionDurationSeconds}
              onTick={() => {}}
            />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white leading-snug flex-1">
            {question.question_text}
          </h2>
        </div>

        {/* Linear progress bar */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-linear ${
              isUrgent
                ? 'bg-gradient-to-r from-red-500 to-red-400'
                : secondsLeft <= 10
                ? 'bg-gradient-to-r from-yellow-500 to-amber-400'
                : 'bg-brand'
            }`}
            style={{ width: `${Math.max(0, (secondsLeft / questionDurationSeconds) * 100)}%` }}
          />
        </div>
      </Card>

      {/* Answer Options Grid */}
      <div className="grid grid-cols-1 gap-3">
        {question.options.map((optionText, idx) => {
          const isSelected = myAnswer?.selected_option_index === idx;
          return (
            <button
              key={idx}
              disabled={hasAnswered || submittingAnswer || secondsLeft === 0}
              onClick={() => onSubmitAnswer(idx)}
              aria-label={`Select option ${optionLabels[idx]}: ${optionText}`}
              className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-all duration-200 ${
                isSelected
                  ? 'border-[#FF5A00] bg-[#FFF4ED] text-[#212226] ring-2 ring-[#FF5A00]/40 shadow-sm'
                  : hasAnswered || secondsLeft === 0
                  ? 'border-white/10 bg-[#0B1020] text-slate-500 cursor-not-allowed opacity-60'
                  : `border-white/10 bg-[#141B2D] text-slate-100 cursor-pointer hover:border-[#FF5A00]/40 hover:shadow-sm hover:scale-[1.01] active:scale-[0.99] ${isUrgent ? 'animate-pulse' : ''}`
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                  isSelected ? 'bg-brand text-white' : 'border border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                {optionLabels[idx]}
              </div>

              <div className="flex-1 pt-1 font-semibold text-sm sm:text-base leading-snug">
                {optionText}
              </div>

              {isSelected && (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 self-center" />
              )}
            </button>
          );
        })}
      </div>

      {/* Answer Locked Notification */}
      {hasAnswered && (
        <Card className="border border-emerald-500/20 bg-[#141B2D] py-3 text-center">
          <div className="flex items-center justify-center gap-2 text-emerald-300 text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            Answer locked — waiting for round to end
            <Zap className="w-3 h-3 text-brand-hover" />
          </div>
        </Card>
      )}
    </div>
  );
};
