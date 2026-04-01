import { create } from 'zustand';
import { toast } from 'sonner';
import { mockFeedback } from '@/data/mock/feedback';
import {
  feedbackService,
  type CreateFeedbackInput,
} from '@/features/feedback/services/feedback-service';
import type { FeedbackItem, FeedbackSource, FeedbackStatus } from '@/types/feedback';

interface FeedbackStoreState {
  feedback: FeedbackItem[];
  search: string;
  ratingFilter: 'all' | number;
  sourceFilter: 'all' | FeedbackSource;
  statusFilter: 'all' | FeedbackStatus;
  setSearch: (value: string) => void;
  setRatingFilter: (value: 'all' | number) => void;
  setSourceFilter: (value: 'all' | FeedbackSource) => void;
  setStatusFilter: (value: 'all' | FeedbackStatus) => void;
  createFeedback: (input: CreateFeedbackInput) => void;
}

export const useFeedbackStore = create<FeedbackStoreState>((set) => ({
  feedback: mockFeedback,
  search: '',
  ratingFilter: 'all',
  sourceFilter: 'all',
  statusFilter: 'all',

  setSearch: (value) => set({ search: value }),
  setRatingFilter: (value) => set({ ratingFilter: value }),
  setSourceFilter: (value) => set({ sourceFilter: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  createFeedback: (input) =>
    set((state) => {
      toast.success('Feedback added');

      return {
        feedback: [feedbackService.create(input), ...state.feedback],
      };
    }),
}));
