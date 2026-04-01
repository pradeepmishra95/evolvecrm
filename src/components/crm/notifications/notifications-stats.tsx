'use client';

import { Card, CardContent } from '@/components/ui/card';
import { useNotificationStore } from '@/store/use-notification-store';

export function NotificationsStats() {
  const notifications = useNotificationStore((state) => state.notifications);

  const unread = notifications.filter((notification) => !notification.read).length;
  const leadFollowUps = notifications.filter(
    (notification) => notification.category === 'lead-follow-ups'
  ).length;
  const renewalAlerts = notifications.filter(
    (notification) => notification.category === 'renewals'
  ).length;
  const categoriesCovered = new Set(
    notifications.map((notification) => notification.category)
  ).size;

  const items = [
    { label: 'Total Alerts', value: notifications.length.toLocaleString('en-IN') },
    { label: 'Unread', value: unread.toLocaleString('en-IN') },
    { label: 'Lead Follow-ups', value: leadFollowUps.toLocaleString('en-IN') },
    { label: 'Renewal Alerts', value: renewalAlerts.toLocaleString('en-IN') },
    { label: 'Categories Covered', value: categoriesCovered.toLocaleString('en-IN') },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.value}</h3>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default NotificationsStats;
