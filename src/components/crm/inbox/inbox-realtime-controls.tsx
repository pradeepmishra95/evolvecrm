'use client';

import * as React from 'react';
import { Bell, BellRing, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCommunicationChannel } from '@/lib/communication';
import { formatCompactDateTimeLabel } from '@/lib/date';
import { useInboxStore } from '@/store/use-inbox-store';
import type { InboxConversation, InboxSource } from '@/types/inbox';

const visibleInboxSources = new Set<InboxSource>([
  'instagram',
  'whatsapp',
  'facebook',
]);

const desktopAlertsStorageKey = 'gymcrm_inbox_desktop_alerts';
const autoRefreshStorageKey = 'gymcrm_inbox_auto_refresh';
const soundAlertsStorageKey = 'gymcrm_inbox_sound_alerts';

function getVisibleConversations(conversations: InboxConversation[]) {
  return conversations.filter((conversation) =>
    visibleInboxSources.has(conversation.context.source)
  );
}

function playAlertTone() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioContextClass) {
      return;
    }

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.04;

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start();

    window.setTimeout(() => {
      oscillator.stop();
      void context.close();
    }, 180);
  } catch {
    // Browser audio permissions can block playback; fail silently.
  }
}

export function InboxRealtimeControls() {
  const conversations = useInboxStore((state) => state.conversations);
  const fetchConversations = useInboxStore((state) => state.fetchConversations);
  const selectConversation = useInboxStore((state) => state.selectConversation);
  const hasFetched = useInboxStore((state) => state.hasFetched);
  const isFetching = useInboxStore((state) => state.isFetching);
  const autoRefreshEnabled = useInboxStore((state) => state.autoRefreshEnabled);
  const soundAlertsEnabled = useInboxStore((state) => state.soundAlertsEnabled);
  const lastSyncedAt = useInboxStore((state) => state.lastSyncedAt);
  const setAutoRefreshEnabled = useInboxStore(
    (state) => state.setAutoRefreshEnabled
  );
  const setSoundAlertsEnabled = useInboxStore((state) => state.setSoundAlertsEnabled);

  const [desktopAlertsEnabled, setDesktopAlertsEnabled] = React.useState(false);
  const [notificationPermission, setNotificationPermission] =
    React.useState<NotificationPermission | 'unsupported'>('default');
  const previousConversationState = React.useRef<
    Record<string, { lastMessageAt: string; unreadCount: number }>
  >({});
  const hasInitializedNotifications = React.useRef(false);

  const visibleConversations = React.useMemo(
    () => getVisibleConversations(conversations),
    [conversations]
  );

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const storedAutoRefresh = window.localStorage.getItem(autoRefreshStorageKey);
    const storedSoundAlerts = window.localStorage.getItem(soundAlertsStorageKey);
    const storedDesktopAlerts = window.localStorage.getItem(
      desktopAlertsStorageKey
    );

    if (storedAutoRefresh === 'false') {
      setAutoRefreshEnabled(false);
    }

    if (storedSoundAlerts === 'false') {
      setSoundAlertsEnabled(false);
    }

    if (!('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }

    setNotificationPermission(window.Notification.permission);
    setDesktopAlertsEnabled(
      storedDesktopAlerts === 'true' && window.Notification.permission === 'granted'
    );
  }, [setAutoRefreshEnabled, setSoundAlertsEnabled]);

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      autoRefreshStorageKey,
      autoRefreshEnabled ? 'true' : 'false'
    );
  }, [autoRefreshEnabled]);

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      soundAlertsStorageKey,
      soundAlertsEnabled ? 'true' : 'false'
    );
  }, [soundAlertsEnabled]);

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      desktopAlertsStorageKey,
      desktopAlertsEnabled ? 'true' : 'false'
    );
  }, [desktopAlertsEnabled]);

  React.useEffect(() => {
    if (!hasFetched || !autoRefreshEnabled) {
      return;
    }

    const intervalId = window.setInterval(() => {
      void fetchConversations();
    }, 15000);

    return () => window.clearInterval(intervalId);
  }, [autoRefreshEnabled, fetchConversations, hasFetched]);

  React.useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const unreadCount = visibleConversations.reduce(
      (sum, conversation) => sum + conversation.unreadCount,
      0
    );
    const baseTitle = 'GymCRM';
    document.title =
      unreadCount > 0 ? `(${unreadCount}) Inbox | ${baseTitle}` : baseTitle;

    return () => {
      document.title = baseTitle;
    };
  }, [visibleConversations]);

  React.useEffect(() => {
    const snapshot = Object.fromEntries(
      visibleConversations.map((conversation) => [
        conversation.id,
        {
          lastMessageAt: conversation.lastMessageAt,
          unreadCount: conversation.unreadCount,
        },
      ])
    );

    if (!hasInitializedNotifications.current) {
      previousConversationState.current = snapshot;
      hasInitializedNotifications.current = true;
      return;
    }

    const newlyUnread = visibleConversations.filter((conversation) => {
      const previous = previousConversationState.current[conversation.id];
      const lastMessage = conversation.messages[conversation.messages.length - 1];

      if (!lastMessage || lastMessage.direction !== 'inbound') {
        return false;
      }

      if (!previous) {
        return conversation.unreadCount > 0;
      }

      return (
        conversation.unreadCount > previous.unreadCount &&
        conversation.lastMessageAt !== previous.lastMessageAt
      );
    });

    if (newlyUnread.length > 0) {
      if (soundAlertsEnabled) {
        playAlertTone();
      }

      if (
        desktopAlertsEnabled &&
        notificationPermission === 'granted' &&
        typeof window !== 'undefined' &&
        'Notification' in window
      ) {
        newlyUnread.slice(0, 3).forEach((conversation) => {
          const notification = new window.Notification(conversation.contactName, {
            body: `${formatCommunicationChannel(
              conversation.context.source
            )}: ${conversation.preview}`,
            tag: conversation.id,
          });

          notification.onclick = () => {
            window.focus();
            selectConversation(conversation.id);
            notification.close();
          };
        });
      }
    }

    previousConversationState.current = snapshot;
  }, [
    desktopAlertsEnabled,
    notificationPermission,
    selectConversation,
    soundAlertsEnabled,
    visibleConversations,
  ]);

  const handleDesktopAlertsToggle = async () => {
    if (notificationPermission === 'unsupported' || typeof window === 'undefined') {
      return;
    }

    if (desktopAlertsEnabled) {
      setDesktopAlertsEnabled(false);
      return;
    }

    if (window.Notification.permission === 'granted') {
      setNotificationPermission('granted');
      setDesktopAlertsEnabled(true);
      return;
    }

    const permission = await window.Notification.requestPermission();
    setNotificationPermission(permission);
    setDesktopAlertsEnabled(permission === 'granted');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => void fetchConversations()}
        isLoading={isFetching}
        leftIcon={<RefreshCw className="h-4 w-4" />}
      >
        Refresh
      </Button>

      <Button
        variant={autoRefreshEnabled ? 'primary' : 'secondary'}
        size="sm"
        onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
      >
        {autoRefreshEnabled ? 'Auto Refresh On' : 'Auto Refresh Off'}
      </Button>

      <Button
        variant={soundAlertsEnabled ? 'primary' : 'secondary'}
        size="sm"
        onClick={() => setSoundAlertsEnabled(!soundAlertsEnabled)}
        leftIcon={
          soundAlertsEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )
        }
      >
        {soundAlertsEnabled ? 'Sound On' : 'Sound Off'}
      </Button>

      <Button
        variant={desktopAlertsEnabled ? 'primary' : 'secondary'}
        size="sm"
        onClick={() => void handleDesktopAlertsToggle()}
        disabled={notificationPermission === 'unsupported'}
        leftIcon={
          desktopAlertsEnabled ? (
            <BellRing className="h-4 w-4" />
          ) : (
            <Bell className="h-4 w-4" />
          )
        }
      >
        {desktopAlertsEnabled ? 'Desktop Alerts On' : 'Desktop Alerts Off'}
      </Button>

      <span className="text-xs text-[var(--muted)]">
        {lastSyncedAt
          ? `Last sync ${formatCompactDateTimeLabel(lastSyncedAt)}`
          : 'Inbox not synced yet'}
      </span>
    </div>
  );
}

export default InboxRealtimeControls;
