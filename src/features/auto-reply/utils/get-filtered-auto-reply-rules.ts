import type { AutoReplyChannel, AutoReplyRule } from '@/types/auto-reply';

interface GetFilteredAutoReplyRulesInput {
  rules: AutoReplyRule[];
  search: string;
  channelFilter: 'all' | AutoReplyChannel;
}

export function getFilteredAutoReplyRules({
  rules,
  search,
  channelFilter,
}: GetFilteredAutoReplyRulesInput) {
  const query = search.trim().toLowerCase();

  return rules.filter((rule) => {
    const matchesChannel = channelFilter === 'all' || rule.channel === channelFilter;
    const matchesSearch =
      !query ||
      rule.title.toLowerCase().includes(query) ||
      rule.description.toLowerCase().includes(query) ||
      rule.trigger.toLowerCase().includes(query) ||
      rule.sampleMessage.toLowerCase().includes(query);

    return matchesChannel && matchesSearch;
  });
}

export default getFilteredAutoReplyRules;
