import type { LeadIntakeChannel } from '@/types/lead-intake';

export const leadIntakeChannels: LeadIntakeChannel[] = [
  {
    id: 'instagram-chat',
    label: 'Instagram Chat',
    destination: 'inbox',
    replyMode: 'instant',
    description:
      'Instagram DMs route into the CRM inbox so the team can reply instantly.',
  },
  {
    id: 'instagram-form',
    label: 'Instagram Form Leads',
    destination: 'leads',
    replyMode: 'manual',
    description:
      'Meta lead forms from Instagram create lead records and can auto-book trials.',
  },
  {
    id: 'whatsapp-chat',
    label: 'WhatsApp Chat',
    destination: 'inbox',
    replyMode: 'instant',
    description:
      'Incoming WhatsApp conversations are saved as CRM inbox threads for quick replies.',
  },
  {
    id: 'phone-call',
    label: 'Phone Calls',
    destination: 'call-logs',
    replyMode: 'callback',
    description:
      'Missed and answered calls are logged so callbacks and outcomes do not get lost.',
  },
  {
    id: 'walk-in-form',
    label: 'Walk-in Form',
    destination: 'leads',
    replyMode: 'manual',
    description:
      'Walk-in visitors can fill a simple intake form that creates a lead in the CRM.',
  },
  {
    id: 'facebook-form',
    label: 'Facebook Form Leads',
    destination: 'leads',
    replyMode: 'manual',
    description:
      'Facebook lead forms are captured alongside Instagram leadgen events in one flow.',
  },
];
