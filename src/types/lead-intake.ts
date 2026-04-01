export const leadCaptureModes = [
  'manual',
  'chat',
  'form',
  'call',
  'walk-in',
] as const;

export type LeadCaptureMode = (typeof leadCaptureModes)[number];

export const leadIntakeChannelIds = [
  'instagram-chat',
  'instagram-form',
  'whatsapp-chat',
  'phone-call',
  'walk-in-form',
  'facebook-form',
] as const;

export type LeadIntakeChannelId = (typeof leadIntakeChannelIds)[number];

export interface LeadIntakeChannel {
  id: LeadIntakeChannelId;
  label: string;
  destination: 'inbox' | 'leads' | 'call-logs';
  replyMode: 'instant' | 'callback' | 'manual';
  description: string;
}
