import type { NotificationCategory, NotificationItem } from '@/types/notification';

interface GetFilteredNotificationsInput {
  notifications: NotificationItem[];
  search: string;
  categoryFilter: 'all' | NotificationCategory;
  unreadOnly: boolean;
}

export function getFilteredNotifications({
  notifications,
  search,
  categoryFilter,
  unreadOnly,
}: GetFilteredNotificationsInput) {
  const query = search.trim().toLowerCase();

  return notifications.filter((notification) => {
    const matchesCategory =
      categoryFilter === 'all' || notification.category === categoryFilter;
    const matchesUnread = !unreadOnly || !notification.read;
    const matchesSearch =
      !query ||
      notification.title.toLowerCase().includes(query) ||
      notification.body.toLowerCase().includes(query) ||
      notification.actionLabel?.toLowerCase().includes(query);

    return matchesCategory && matchesUnread && matchesSearch;
  });
}

export default getFilteredNotifications;
