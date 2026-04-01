import type {
  LeadCaptureMode,
  LeadIntakeChannelId,
} from '@/types/lead-intake';

export const leadSources = [
  'instagram',
  'facebook',
  'website',
  'whatsapp',
  'walk-in',
] as const;

export const leadStages = [
  'new',
  'follow-up-1',
  'follow-up-2',
  'follow-up-3',
  'contacted',
  'visit-booked',
  'trial-done',
  'negotiation',
  'enrolled',
  'converted',
  'lost',
] as const;

export type LeadSource = (typeof leadSources)[number];
export type LeadStage = (typeof leadStages)[number];

export interface Lead {
  id: string;
  name: string;
  phone: string;
  age?: number;
  gender?: string;
  trainingType?: string;
  experience?: string;
  source: LeadSource;
  stage: LeadStage;
  programInterestedIn?: string;
  followUp1?: string;
  followUp2?: string;
  followUp3?: string;
  assignedTo?: string;
  followUpDate?: string;
  notes?: string;
  captureMode?: LeadCaptureMode;
  intakeChannel?: LeadIntakeChannelId;
  externalFormId?: string;
  createdAt: string;
  updatedAt: string;
}
