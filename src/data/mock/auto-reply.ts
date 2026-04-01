import type { AutoReplyRule } from '@/types/auto-reply';

export const mockAutoReplyRules: AutoReplyRule[] = [
  {
    id: 'reply_1',
    title: 'Missed Call Callback',
    description: 'Send an acknowledgment after any missed inbound call.',
    channel: 'phone',
    trigger: 'Missed incoming call',
    enabled: true,
    sampleMessage:
      'Hi! We noticed your missed call to GymCRM. Reply here or call us back and we will help you with memberships, trials, or PT slots.',
    owner: 'Reception Desk',
    updatedAt: '2026-03-28T14:15:00.000Z',
  },
  {
    id: 'reply_2',
    title: 'WhatsApp First Reply',
    description: 'Warm first response for new lead messages on WhatsApp.',
    channel: 'whatsapp',
    trigger: 'First inbound WhatsApp message',
    enabled: true,
    sampleMessage:
      'Welcome to GymCRM! Tell us whether you are interested in MMA, calisthenics, or PT and we will share the best batch or package for you.',
    owner: 'Sales Desk',
    updatedAt: '2026-03-29T09:10:00.000Z',
  },
  {
    id: 'reply_3',
    title: 'Instagram DM Reply',
    description: 'Quick qualification template for Instagram inquiries.',
    channel: 'instagram',
    trigger: 'New Instagram DM',
    enabled: true,
    sampleMessage:
      'Thanks for reaching out on Instagram. We can help with trial bookings, pricing, and PT plans. Share your goal and preferred timings.',
    owner: 'Riya',
    updatedAt: '2026-03-27T19:30:00.000Z',
  },
  {
    id: 'reply_4',
    title: 'Facebook Lead Reply',
    description: 'Auto-response for Facebook form and DM leads.',
    channel: 'facebook',
    trigger: 'New Facebook message',
    enabled: false,
    sampleMessage:
      'Thanks for contacting us through Facebook. A team member will message you shortly with current plans, trial slots, and facility details.',
    owner: 'Sales Desk',
    updatedAt: '2026-03-25T12:05:00.000Z',
  },
  {
    id: 'reply_5',
    title: 'After-Hours Reply',
    description: 'Set expectations when leads message outside working hours.',
    channel: 'system',
    trigger: 'Message received after 10 PM',
    enabled: true,
    sampleMessage:
      'We are offline right now, but your message is safely queued. Our team will respond first thing in the morning.',
    owner: 'Admin User',
    updatedAt: '2026-03-29T00:15:00.000Z',
  },
  {
    id: 'reply_6',
    title: 'Lead Assignment Alert',
    description: 'Notify the assigned team member when a hot lead is claimed.',
    channel: 'system',
    trigger: 'Lead assigned to staff',
    enabled: true,
    sampleMessage:
      'A new hot lead has been assigned to you. Review the notes and make contact within 15 minutes.',
    owner: 'Admin User',
    updatedAt: '2026-03-28T17:22:00.000Z',
  },
];
