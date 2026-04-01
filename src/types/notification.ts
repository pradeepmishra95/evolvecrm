export const notificationCategories = [
  'renewals',
  'lead-follow-ups',
  'payments',
  'attendance',
  'pt',
  'system',
] as const;

export type NotificationCategory = (typeof notificationCategories)[number];

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  createdAt: string;
  read: boolean;
  actionLabel?: string;
}
