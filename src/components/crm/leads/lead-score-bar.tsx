'use client';

import { cn } from '@/lib/cn';

interface LeadScoreBarProps {
  score: number;
}

export function LeadScoreBar({ score }: LeadScoreBarProps) {
  const toneClass =
    score >= 80
      ? 'bg-[var(--danger)]'
      : score >= 55
        ? 'bg-[var(--warning)]'
        : 'bg-[#60A5FA]';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--muted)]">Lead Score</span>
        <span className="font-medium">{score}/100</span>
      </div>
      <div className="h-2 rounded-full bg-white/5">
        <div
          className={cn('h-2 rounded-full transition-all', toneClass)}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export default LeadScoreBar;
