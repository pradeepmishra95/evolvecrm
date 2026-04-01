import { create } from 'zustand';
import { toast } from 'sonner';
import { mockAutoReplyRules } from '@/data/mock/auto-reply';
import {
  autoReplyService,
  type CreateAutoReplyRuleInput,
} from '@/features/auto-reply/services/auto-reply-service';
import type { AutoReplyChannel, AutoReplyRule } from '@/types/auto-reply';

interface AutoReplyStoreState {
  rules: AutoReplyRule[];
  search: string;
  channelFilter: 'all' | AutoReplyChannel;
  setSearch: (value: string) => void;
  setChannelFilter: (value: 'all' | AutoReplyChannel) => void;
  createRule: (input: CreateAutoReplyRuleInput) => void;
  toggleRule: (id: string) => void;
}

export const useAutoReplyStore = create<AutoReplyStoreState>((set) => ({
  rules: mockAutoReplyRules,
  search: '',
  channelFilter: 'all',

  setSearch: (value) => set({ search: value }),
  setChannelFilter: (value) => set({ channelFilter: value }),
  createRule: (input) =>
    set((state) => {
      toast.success('Automation rule created');

      return {
        rules: [autoReplyService.create(input), ...state.rules],
      };
    }),
  toggleRule: (id) =>
    set((state) => {
      const existing = state.rules.find((rule) => rule.id === id);
      if (!existing) return state;

      toast.success(existing.enabled ? 'Rule paused' : 'Rule enabled');

      return {
        rules: state.rules.map((rule) =>
          rule.id === id ? autoReplyService.toggle(rule) : rule
        ),
      };
    }),
}));
