export const callDirections = ['incoming', 'outgoing'] as const;
export type CallDirection = (typeof callDirections)[number];

export const callStatuses = ['answered', 'missed', 'callback-pending'] as const;
export type CallStatus = (typeof callStatuses)[number];

export const callSources = [
  'website',
  'whatsapp',
  'instagram',
  'facebook',
  'referral',
  'walk-in',
] as const;
export type CallSource = (typeof callSources)[number];

export interface CallLog {
  id: string;
  contactName: string;
  phone: string;
  direction: CallDirection;
  status: CallStatus;
  durationSeconds: number;
  assignedStaff: string;
  timestamp: string;
  source?: CallSource;
  notes?: string;
}
