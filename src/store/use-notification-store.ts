import { create } from 'zustand';
import { toast } from 'sonner';
import { mockNotifications } from '@/data/mock/notifications';
import { buildDerivedNotifications } from '@/features/notifications/utils/build-notifications';
import { useActivityLogStore } from '@/store/use-activity-log-store';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useLeadStore } from '@/store/use-lead-store';
import { useMemberStore } from '@/store/use-member-store';
import { usePaymentStore } from '@/store/use-payment-store';
import { usePTClientStore } from '@/store/use-pt-client-store';
import { useRenewalStore } from '@/store/use-renewal-store';
import type { NotificationCategory, NotificationItem } from '@/types/notification';

const applyReadState = (
  notifications: NotificationItem[],
  readState: Record<string, boolean>
) =>
  notifications.map((notification) => ({
    ...notification,
    read: readState[notification.id] ?? notification.read,
  }));

interface NotificationStoreState {
  notifications: NotificationItem[];
  readState: Record<string, boolean>;
  search: string;
  categoryFilter: 'all' | NotificationCategory;
  unreadOnly: boolean;
  setSearch: (value: string) => void;
  setCategoryFilter: (value: 'all' | NotificationCategory) => void;
  setUnreadOnly: (value: boolean) => void;
  syncNotificationsFromSources: () => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export const useNotificationStore = create<NotificationStoreState>((set) => ({
  notifications: mockNotifications,
  readState: {},
  search: '',
  categoryFilter: 'all',
  unreadOnly: false,

  setSearch: (value) => set({ search: value }),
  setCategoryFilter: (value) => set({ categoryFilter: value }),
  setUnreadOnly: (value) => set({ unreadOnly: value }),
  syncNotificationsFromSources: () => {
    const membersStore = useMemberStore.getState();
    const leadsStore = useLeadStore.getState();
    const paymentsStore = usePaymentStore.getState();
    const renewalsStore = useRenewalStore.getState();
    const attendanceStore = useAttendanceStore.getState();
    const ptClientsStore = usePTClientStore.getState();
    const activityLogsStore = useActivityLogStore.getState();

    const sourcesReady =
      membersStore.hasFetched &&
      leadsStore.hasFetched &&
      paymentsStore.hasFetched &&
      renewalsStore.hasFetched &&
      attendanceStore.hasFetched &&
      ptClientsStore.hasFetched &&
      activityLogsStore.hasFetched;

    const nextNotifications = sourcesReady
      ? buildDerivedNotifications({
          members: membersStore.members,
          leads: leadsStore.leads,
          payments: paymentsStore.payments,
          renewals: renewalsStore.renewals,
          attendance: attendanceStore.attendance,
          ptClients: ptClientsStore.clients,
          activityLogs: activityLogsStore.activityLogs,
        })
      : mockNotifications;

    set((state) => ({
      notifications: applyReadState(nextNotifications, state.readState),
    }));
  },
  markRead: (id) =>
    set((state) => ({
      readState: {
        ...state.readState,
        [id]: true,
      },
      notifications: state.notifications.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      ),
    })),
  markAllRead: () =>
    set((state) => {
      toast.success('All notifications marked as read');

      const nextReadState = { ...state.readState };
      state.notifications.forEach((notification) => {
        nextReadState[notification.id] = true;
      });

      return {
        readState: nextReadState,
        notifications: state.notifications.map((notification) => ({
          ...notification,
          read: true,
        })),
      };
    }),
}));
