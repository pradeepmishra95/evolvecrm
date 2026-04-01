'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useFeedbackStore } from '@/store/use-feedback-store';
import { feedbackSources, feedbackStatuses } from '@/types/feedback';
import { formatCommunicationChannel, formatFeedbackStatus } from '@/lib/communication';

export function FeedbackFilters() {
  const search = useFeedbackStore((state) => state.search);
  const ratingFilter = useFeedbackStore((state) => state.ratingFilter);
  const sourceFilter = useFeedbackStore((state) => state.sourceFilter);
  const statusFilter = useFeedbackStore((state) => state.statusFilter);
  const setSearch = useFeedbackStore((state) => state.setSearch);
  const setRatingFilter = useFeedbackStore((state) => state.setRatingFilter);
  const setSourceFilter = useFeedbackStore((state) => state.setSourceFilter);
  const setStatusFilter = useFeedbackStore((state) => state.setStatusFilter);

  return (
    <div className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[var(--shadow-soft)] md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_160px_180px_180px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or feedback text"
          className="pl-9"
        />
      </div>

      <Select
        value={String(ratingFilter)}
        onChange={(event) =>
          setRatingFilter(event.target.value === 'all' ? 'all' : Number(event.target.value))
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All ratings
        </option>
        {[5, 4, 3, 2, 1].map((rating) => (
          <option
            key={rating}
            value={rating}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {rating} stars
          </option>
        ))}
      </Select>

      <Select
        value={sourceFilter}
        onChange={(event) =>
          setSourceFilter(event.target.value as typeof sourceFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All sources
        </option>
        {feedbackSources.map((source) => (
          <option
            key={source}
            value={source}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatCommunicationChannel(source)}
          </option>
        ))}
      </Select>

      <Select
        value={statusFilter}
        onChange={(event) =>
          setStatusFilter(event.target.value as typeof statusFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All statuses
        </option>
        {feedbackStatuses.map((status) => (
          <option
            key={status}
            value={status}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatFeedbackStatus(status)}
          </option>
        ))}
      </Select>
    </div>
  );
}

export default FeedbackFilters;
