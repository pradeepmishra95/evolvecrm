'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  formatNotificationCategory,
  getNotificationCategoryBadgeVariant,
} from '@/lib/communication';
import { useNotificationStore } from '@/store/use-notification-store';
import { notificationCategories } from '@/types/notification';

export function NotificationsSummary() {
  const notifications = useNotificationStore((state) => state.notifications);

  return (
    <Card className="h-fit">
      <CardHeader className="space-y-2">
        <CardTitle>Notification Summary</CardTitle>
        <p className="text-sm text-[var(--muted)]">
          Unread distribution across key CRM categories.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {notificationCategories.map((category) => {
          const total = notifications.filter(
            (notification) => notification.category === category
          ).length;
          const unread = notifications.filter(
            (notification) => notification.category === category && !notification.read
          ).length;

          return (
            <div
              key={category}
              className="rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <Badge variant={getNotificationCategoryBadgeVariant(category)}>
                  {formatNotificationCategory(category)}
                </Badge>
                <p className="text-sm text-[var(--muted)]">
                  {unread}/{total} unread
                </p>
              </div>

              <div className="mt-3 h-2 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[var(--primary)]"
                  style={{ width: `${total === 0 ? 0 : (unread / total) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default NotificationsSummary;
