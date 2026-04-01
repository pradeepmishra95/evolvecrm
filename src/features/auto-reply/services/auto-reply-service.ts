import type { AutoReplyChannel, AutoReplyRule } from '@/types/auto-reply';

export interface CreateAutoReplyRuleInput {
  title: string;
  description: string;
  channel: AutoReplyChannel;
  trigger: string;
  sampleMessage: string;
}

export const autoReplyService = {
  create(input: CreateAutoReplyRuleInput): AutoReplyRule {
    return {
      id: `reply_${crypto.randomUUID()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      channel: input.channel,
      trigger: input.trigger.trim(),
      enabled: true,
      sampleMessage: input.sampleMessage.trim(),
      owner: 'Admin User',
      updatedAt: new Date().toISOString(),
    };
  },

  toggle(rule: AutoReplyRule): AutoReplyRule {
    return {
      ...rule,
      enabled: !rule.enabled,
      updatedAt: new Date().toISOString(),
    };
  },
};
