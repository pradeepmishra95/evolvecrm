import { create } from 'zustand';
import { mockActivityLogs } from '@/data/mock/activity-logs';
import {
  activityLogsService,
  type CreateActivityLogInput,
} from '@/features/activity-logs/services/activity-logs-service';
import { isFirebaseDataSyncEnabled } from '@/lib/firebase/config';
import type {
  ActivityLogEntry,
  ActivityModule,
  ActivitySeverity,
} from '@/types/activity-log';

type ActivityLogsDataSource = 'mock' | 'firebase';

const logActivityLogSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[activity-logs] ${action} sync failed`, error);
};

interface ActivityLogStoreState {
  activityLogs: ActivityLogEntry[];
  search: string;
  moduleFilter: 'all' | ActivityModule;
  severityFilter: 'all' | ActivitySeverity;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: ActivityLogsDataSource;
  setSearch: (value: string) => void;
  setModuleFilter: (value: 'all' | ActivityModule) => void;
  setSeverityFilter: (value: 'all' | ActivitySeverity) => void;
  fetchActivityLogs: () => Promise<void>;
  createActivityLog: (input: CreateActivityLogInput) => ActivityLogEntry;
  createActivityLogAsync: (input: CreateActivityLogInput) => Promise<ActivityLogEntry>;
}

export const useActivityLogStore = create<ActivityLogStoreState>((set, get) => ({
  activityLogs: mockActivityLogs,
  search: '',
  moduleFilter: 'all',
  severityFilter: 'all',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setModuleFilter: (value) => set({ moduleFilter: value }),
  setSeverityFilter: (value) => set({ severityFilter: value }),

  fetchActivityLogs: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    if (!isFirebaseDataSyncEnabled()) {
      set({
        activityLogs:
          state.activityLogs.length > 0 ? state.activityLogs : mockActivityLogs,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      });
      return;
    }

    set({ isFetching: true });

    const result = await activityLogsService.getAllActivityLogs(state.activityLogs);

    if (result.error) {
      logActivityLogSyncError('fetch', result.error);
      set((currentState) => ({
        activityLogs:
          currentState.activityLogs.length > 0
            ? currentState.activityLogs
            : mockActivityLogs,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set({
      activityLogs: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    });
  },

  createActivityLog: (input) => {
    const newEntry = activityLogsService.create(input);

    set((state) => ({
      activityLogs: [newEntry, ...state.activityLogs],
    }));

    return newEntry;
  },

  createActivityLogAsync: async (input) => {
    const optimisticEntry = activityLogsService.create(input);

    set((state) => ({
      activityLogs: [optimisticEntry, ...state.activityLogs],
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));

    if (!isFirebaseDataSyncEnabled()) {
      set({ isSyncing: false, dataSource: 'mock' });
      return optimisticEntry;
    }

    const result = await activityLogsService.createActivityLog(
      input,
      optimisticEntry
    );

    if (result.error || !result.data) {
      logActivityLogSyncError('create', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return optimisticEntry;
    }

    set((state) => ({
      activityLogs: state.activityLogs.map((entry) =>
        entry.id === optimisticEntry.id ? result.data! : entry
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));

    return result.data;
  },
}));
