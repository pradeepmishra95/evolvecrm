'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

interface RatingStarsProps {
  value: number;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md';
}

export function RatingStars({
  value,
  onChange,
  size = 'md',
}: RatingStarsProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        const sizeClass = size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';

        if (!onChange) {
          return (
            <Star
              key={star}
              className={cn(
                sizeClass,
                filled ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-white/20'
              )}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="rounded-md p-1 transition hover:bg-white/5"
            aria-label={`Set rating to ${star}`}
          >
            <Star
              className={cn(
                sizeClass,
                filled ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-white/20'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export default RatingStars;
