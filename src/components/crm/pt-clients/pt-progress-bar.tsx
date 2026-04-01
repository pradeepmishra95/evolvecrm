'use client';

import { getPTProgress } from '@/lib/pt-client';
import type { PTClient } from '@/types/pt-client';

interface PTProgressBarProps {
  client: Pick<PTClient, 'sessionsTotal' | 'sessionsLeft'>;
}

export function PTProgressBar({ client }: PTProgressBarProps) {
  const progress = getPTProgress(client);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--muted)]">Progress</span>
        <span className="font-medium">{progress}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/5">
        <div
          className="h-2 rounded-full bg-[var(--primary)] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default PTProgressBar;
