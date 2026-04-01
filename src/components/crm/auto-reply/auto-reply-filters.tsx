'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAutoReplyStore } from '@/store/use-auto-reply-store';
import { autoReplyChannels } from '@/types/auto-reply';
import { formatCommunicationChannel } from '@/lib/communication';

export function AutoReplyFilters() {
  const search = useAutoReplyStore((state) => state.search);
  const channelFilter = useAutoReplyStore((state) => state.channelFilter);
  const setSearch = useAutoReplyStore((state) => state.setSearch);
  const setChannelFilter = useAutoReplyStore((state) => state.setChannelFilter);

  return (
    <div className="grid gap-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[var(--shadow-soft)] lg:grid-cols-[minmax(0,1fr)_220px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search rules, descriptions, or triggers"
          className="pl-9"
        />
      </div>

      <Select
        value={channelFilter}
        onChange={(event) =>
          setChannelFilter(event.target.value as typeof channelFilter)
        }
      >
        <option value="all" className="bg-[var(--panel)] text-[var(--text)]">
          All channels
        </option>
        {autoReplyChannels.map((channel) => (
          <option
            key={channel}
            value={channel}
            className="bg-[var(--panel)] text-[var(--text)]"
          >
            {formatCommunicationChannel(channel)}
          </option>
        ))}
      </Select>
    </div>
  );
}

export default AutoReplyFilters;
