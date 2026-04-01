import type { MemberProgram } from '@/types/member';

export const trialStatuses = [
  'booked',
  'confirmed',
  'attended',
  'no-show',
  'converted',
] as const;

export const trialSources = [
  'instagram',
  'facebook',
  'website',
  'whatsapp',
  'walk-in',
  'referral',
] as const;

export type TrialStatus = (typeof trialStatuses)[number];
export type TrialSource = (typeof trialSources)[number];

export interface TrialBooking {
  id: string;
  leadId?: string;
  name: string;
  phone: string;
  age?: number;
  gender?: string;
  trainingType?: string;
  experience?: string;
  program: MemberProgram;
  trialDate: string;
  timeSlot: string;
  assignedCoach: string;
  status: TrialStatus;
  source: TrialSource;
  notes?: string;
  createdAt: string;
}
