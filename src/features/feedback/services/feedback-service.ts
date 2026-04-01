import type { FeedbackItem, FeedbackSource, FeedbackStatus } from '@/types/feedback';
import type { MemberProgram } from '@/types/member';

export interface CreateFeedbackInput {
  name: string;
  personType: 'member' | 'trial';
  rating: number;
  comment: string;
  source: FeedbackSource;
  status: FeedbackStatus;
  submittedAt: string;
  program?: MemberProgram;
}

export const feedbackService = {
  create(input: CreateFeedbackInput): FeedbackItem {
    return {
      id: `fb_${crypto.randomUUID()}`,
      name: input.name.trim(),
      personType: input.personType,
      rating: input.rating,
      comment: input.comment.trim(),
      source: input.source,
      status: input.status,
      submittedAt: input.submittedAt,
      program: input.program,
    };
  },
};
