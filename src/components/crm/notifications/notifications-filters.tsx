'use client';

import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { formatNotificationCategory } from '@/lib/communication';
import { useNotificationStore } from '@/store/use-notification-store';
import { notificationCategories } from '@/types/notification';

export function NotificationsFilters() {
  const search = useNotificationStore((state) => state.search);
  const categoryFilter = useNotificationStore((state) => state.categoryFilter);
  const unreadOnly = useNotificationStore((state) => state.unreadOnly);
  const setSearch = useNotificationStore((state) => state.setSearch);
  const setCategoryFilter = useNotificationStore((state) => state.setCategoryFilter);
  const setUnreadOnly = useNotificationStore((state) => state.setUnreadOnly);

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 shadow-[var(--shadow-soft)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search notifications"
            className="pl-9"
          />
        </div>

        <Button
          variant={unreadOnly ? 'secondary' : 'ghost'}
          onClick={() => setUnreadOnly(!unreadOnly)}
        >
          {unreadOnly ? 'Showing unread only' : 'Show unread only'}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={categoryFilter === 'all' ? 'secondary' : 'ghost'}
          className={cn(categoryFilter === 'all' && 'border-[rgba(212,175,55,0.22)]')}
          onClick={() => setCategoryFilter('all')}
        >
          All
        </Button>
        {notificationCategories.map((category) => (
          <Button
            key={category}
            size="sm"
            variant={categoryFilter === category ? 'secondary' : 'ghost'}
            className={cn(
              categoryFilter === category && 'border-[rgba(212,175,55,0.22)]'
            )}
            onClick={() => setCategoryFilter(category)}
          >
            {formatNotificationCategory(category)}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default NotificationsFilters;
