'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNotificationStore } from '@/store/use-notification-store';

export function NotificationsPageHeader() {
  const notifications = useNotificationStore((state) => state.notifications);
  const markAllRead = useNotificationStore((state) => state.markAllRead);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Review CRM alerts for renewals, follow-ups, attendance, PT, and system activity.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant={unreadCount > 0 ? 'warning' : 'success'}>
          {unreadCount} unread
        </Badge>
        <Button
          variant="secondary"
          onClick={markAllRead}
          disabled={unreadCount === 0}
        >
          Mark All Read
        </Button>
      </div>
    </div>
  );
}

export default NotificationsPageHeader;
