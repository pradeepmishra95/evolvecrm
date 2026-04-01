'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getFilteredNotifications } from '@/features/notifications/utils/get-filtered-notifications';
import { cn } from '@/lib/cn';
import {
  formatNotificationCategory,
  getNotificationCategoryBadgeVariant,
} from '@/lib/communication';
import { formatRelativeTimeLabel } from '@/lib/date';
import { useNotificationStore } from '@/store/use-notification-store';

export function NotificationsList() {
  const notifications = useNotificationStore((state) => state.notifications);
  const search = useNotificationStore((state) => state.search);
  const categoryFilter = useNotificationStore((state) => state.categoryFilter);
  const unreadOnly = useNotificationStore((state) => state.unreadOnly);
  const markRead = useNotificationStore((state) => state.markRead);

  const filteredNotifications = getFilteredNotifications({
    notifications,
    search,
    categoryFilter,
    unreadOnly,
  });

  return (
    <div className="space-y-4">
      {filteredNotifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[var(--muted)]">
            No notifications match the current filters.
          </CardContent>
        </Card>
      ) : (
        filteredNotifications.map((notification) => (
          <Card
            key={notification.id}
            className={cn(
              !notification.read &&
                'border-[rgba(212,175,55,0.25)] bg-[rgba(212,175,55,0.05)]'
            )}
          >
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={getNotificationCategoryBadgeVariant(notification.category)}
                    >
                      {formatNotificationCategory(notification.category)}
                    </Badge>
                    {!notification.read ? <Badge variant="warning">Unread</Badge> : null}
                  </div>

                  <h3 className="mt-3 text-base font-semibold">{notification.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {notification.body}
                  </p>
                </div>

                <p className="text-sm text-[var(--muted)]">
                  {formatRelativeTimeLabel(notification.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                  Suggested action: {notification.actionLabel ?? 'Review alert'}
                </p>

                <Button
                  size="sm"
                  variant={notification.read ? 'ghost' : 'secondary'}
                  disabled={notification.read}
                  onClick={() => markRead(notification.id)}
                >
                  {notification.read ? 'Read' : 'Mark Read'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}

export default NotificationsList;
