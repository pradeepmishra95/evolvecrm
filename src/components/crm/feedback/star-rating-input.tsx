'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

interface StarRatingInputProps {
  value: number;
  onChange?: (value: number) => void;
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= value;

        if (!onChange) {
          return (
            <Star
              key={star}
              className={cn(
                'h-4 w-4',
                isFilled ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-white/20'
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
                'h-5 w-5',
                isFilled ? 'fill-[var(--primary)] text-[var(--primary)]' : 'text-white/20'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export default StarRatingInput;
