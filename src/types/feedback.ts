import type { MemberProgram } from '@/types/member';

export const feedbackSources = [
  'google',
  'trial',
  'whatsapp',
  'instagram',
  'front-desk',
] as const;
export type FeedbackSource = (typeof feedbackSources)[number];

export const feedbackStatuses = ['new', 'reviewed', 'resolved', 'follow-up'] as const;
export type FeedbackStatus = (typeof feedbackStatuses)[number];

export interface FeedbackItem {
  id: string;
  name: string;
  personType: 'member' | 'trial';
  rating: number;
  comment: string;
  source: FeedbackSource;
  submittedAt: string;
  status: FeedbackStatus;
  program?: MemberProgram;
}
