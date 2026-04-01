import { create } from 'zustand';
import { toast } from 'sonner';
import { mockCallLogs } from '@/data/mock/call-logs';
import {
  callLogsService,
  type CreateCallLogInput,
  type UpdateCallLogStatusInput,
} from '@/features/call-logs/services/call-logs-service';
import type { CallDirection, CallLog, CallSource, CallStatus } from '@/types/call-log';

interface CallLogStoreState {
  callLogs: CallLog[];
  search: string;
  statusFilter: 'all' | CallStatus;
  directionFilter: 'all' | CallDirection;
  sourceFilter: 'all' | CallSource;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: 'mock' | 'firebase';
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | CallStatus) => void;
  setDirectionFilter: (value: 'all' | CallDirection) => void;
  setSourceFilter: (value: 'all' | CallSource) => void;
  fetchCallLogs: () => Promise<void>;
  createCallLog: (input: CreateCallLogInput) => Promise<void>;
  updateCallStatus: (input: UpdateCallLogStatusInput) => Promise<void>;
}

const logCallSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[call-logs] ${action} sync failed`, error);
};

export const useCallLogStore = create<CallLogStoreState>((set, get) => ({
  callLogs: mockCallLogs,
  search: '',
  statusFilter: 'all',
  directionFilter: 'all',
  sourceFilter: 'all',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  setDirectionFilter: (value) => set({ directionFilter: value }),
  setSourceFilter: (value) => set({ sourceFilter: value }),

  fetchCallLogs: async () => {
    if (get().isFetching) {
      return;
    }

    set({ isFetching: true });
    const result = await callLogsService.getAllCallLogs();

    if (result.error) {
      logCallSyncError('fetch', result.error);
      set((state) => ({
        callLogs: state.callLogs.length > 0 ? state.callLogs : mockCallLogs,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set({
      callLogs: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: result.data.length > 0 ? 'firebase' : 'mock',
    });
  },

  createCallLog: async (input) => {
    const optimisticCallLog = callLogsService.create(input);

    set((state) => ({
      callLogs: [optimisticCallLog, ...state.callLogs],
      isSyncing: true,
      hasFetched: true,
    }));
    toast.success('Call log added');

    const result = await callLogsService.createRemote(input, optimisticCallLog);

    if (result.error || !result.data) {
      logCallSyncError('create', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      callLogs: state.callLogs.map((callLog) =>
        callLog.id === optimisticCallLog.id ? result.data! : callLog
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updateCallStatus: async (input) => {
    const existing = get().callLogs.find((callLog) => callLog.id === input.id);
    if (!existing) {
      return;
    }

    const optimisticCallLog = callLogsService.updateStatus(existing, input);

    set((state) => ({
      callLogs: state.callLogs.map((callLog) =>
        callLog.id === input.id ? optimisticCallLog : callLog
      ),
      isSyncing: true,
    }));
    toast.success('Call status updated');

    const result = await callLogsService.updateRemoteStatus(input, optimisticCallLog);

    if (result.error || !result.data) {
      logCallSyncError('update', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      callLogs: state.callLogs.map((callLog) =>
        callLog.id === input.id ? result.data! : callLog
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },
}));
