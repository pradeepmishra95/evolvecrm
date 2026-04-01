import type { FeedbackItem, FeedbackSource, FeedbackStatus } from '@/types/feedback';

interface GetFilteredFeedbackInput {
  feedback: FeedbackItem[];
  search: string;
  ratingFilter: 'all' | number;
  sourceFilter: 'all' | FeedbackSource;
  statusFilter: 'all' | FeedbackStatus;
}

export function getFilteredFeedback({
  feedback,
  search,
  ratingFilter,
  sourceFilter,
  statusFilter,
}: GetFilteredFeedbackInput) {
  const query = search.trim().toLowerCase();

  return feedback.filter((item) => {
    const matchesRating = ratingFilter === 'all' || item.rating === ratingFilter;
    const matchesSource = sourceFilter === 'all' || item.source === sourceFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.comment.toLowerCase().includes(query);

    return matchesRating && matchesSource && matchesStatus && matchesSearch;
  });
}

export default getFilteredFeedback;
