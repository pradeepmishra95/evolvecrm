export const autoReplyChannels = [
  'whatsapp',
  'instagram',
  'facebook',
  'phone',
  'system',
] as const;

export type AutoReplyChannel = (typeof autoReplyChannels)[number];

export interface AutoReplyRule {
  id: string;
  title: string;
  description: string;
  channel: AutoReplyChannel;
  trigger: string;
  enabled: boolean;
  sampleMessage: string;
  owner: string;
  updatedAt: string;
}
