import { create } from 'zustand';
import { toast } from 'sonner';
import { mockAttendance } from '@/data/mock/attendance';
import {
  attendanceService,
  type MarkAttendanceInput,
  type UpdateAttendanceInput,
} from '@/features/attendance/services/attendance-service';
import { isFirebaseDataSyncEnabled } from '@/lib/firebase/config';
import { useMemberStore } from '@/store/use-member-store';
import type { AttendanceRecord, AttendanceStatus } from '@/types/attendance';

type AttendanceDataSource = 'mock' | 'firebase';

const logAttendanceSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[attendance] ${action} sync failed`, error);
};

const resolveAttendanceMember = async (
  input: Pick<MarkAttendanceInput, 'memberId'>
) => {
  const memberStore = useMemberStore.getState();
  const preFetchMembers = memberStore.members;
  const fallbackMember = preFetchMembers.find(
    (member) => member.id === input.memberId
  );

  if (isFirebaseDataSyncEnabled() && !memberStore.hasFetched) {
    await memberStore.fetchMembers();
  }

  const members = useMemberStore.getState().members;

  return (
    members.find((member) => member.id === input.memberId) ??
    (fallbackMember
      ? members.find(
          (member) =>
            member.phone === fallbackMember.phone ||
            member.name.trim().toLowerCase() ===
              fallbackMember.name.trim().toLowerCase()
        )
      : undefined) ??
    fallbackMember
  );
};

interface AttendanceStoreState {
  attendance: AttendanceRecord[];
  search: string;
  selectedDate: string;
  statusFilter: 'all' | AttendanceStatus;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: AttendanceDataSource;
  setSearch: (value: string) => void;
  setSelectedDate: (value: string) => void;
  setStatusFilter: (value: 'all' | AttendanceStatus) => void;
  fetchAttendance: () => Promise<void>;
  markAttendance: (input: MarkAttendanceInput) => void;
  markAttendanceAsync: (input: MarkAttendanceInput) => Promise<void>;
  updateAttendance: (input: UpdateAttendanceInput) => void;
  updateAttendanceAsync: (input: UpdateAttendanceInput) => Promise<void>;
}

export const useAttendanceStore = create<AttendanceStoreState>((set, get) => ({
  attendance: mockAttendance,
  search: '',
  selectedDate: '2026-03-27',
  statusFilter: 'all',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setSelectedDate: (value) => set({ selectedDate: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),

  fetchAttendance: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    if (!isFirebaseDataSyncEnabled()) {
      set({
        attendance:
          state.attendance.length > 0 ? state.attendance : mockAttendance,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      });
      return;
    }

    set({ isFetching: true });

    const memberStore = useMemberStore.getState();

    if (!memberStore.hasFetched) {
      await memberStore.fetchMembers();
    }

    const result = await attendanceService.getAllAttendance();

    if (result.error) {
      logAttendanceSyncError('fetch', result.error);
      set((currentState) => ({
        attendance:
          currentState.attendance.length > 0
            ? currentState.attendance
            : mockAttendance,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set({
      attendance: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    });
  },

  markAttendance: (input) =>
    set((state) => {
      const existing = state.attendance.find(
        (record) => record.memberId === input.memberId && record.date === input.date
      );

      if (existing) {
        toast.info('Attendance already exists for this member on selected date');
        return state;
      }

      const newRecord = attendanceService.create(input);
      toast.success('Attendance marked');

      return {
        attendance: [newRecord, ...state.attendance],
      };
    }),

  markAttendanceAsync: async (input) => {
    const existing = get().attendance.find(
      (record) => record.memberId === input.memberId && record.date === input.date
    );

    if (existing) {
      toast.info('Attendance already exists for this member on selected date');
      return;
    }

    const member = await resolveAttendanceMember({ memberId: input.memberId });
    const optimisticRecord = attendanceService.create({
      ...input,
      memberId: member?.id ?? input.memberId,
    });

    set((state) => ({
      attendance: [optimisticRecord, ...state.attendance],
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('Attendance marked');

    if (!isFirebaseDataSyncEnabled()) {
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const result = await attendanceService.createAttendance(
      {
        ...input,
        memberId: member?.id ?? input.memberId,
      },
      optimisticRecord
    );

    if (result.error || !result.data) {
      logAttendanceSyncError('create', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      attendance: state.attendance.map((record) =>
        record.id === optimisticRecord.id ? result.data! : record
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updateAttendance: (input) =>
    set((state) => {
      const record = state.attendance.find((item) => item.id === input.id);

      if (!record) {
        return state;
      }

      toast.success('Attendance updated');

      return {
        attendance: state.attendance.map((item) =>
          item.id === input.id ? attendanceService.update(item, input) : item
        ),
      };
    }),

  updateAttendanceAsync: async (input) => {
    const existingRecord = get().attendance.find((item) => item.id === input.id);

    if (!existingRecord) {
      return;
    }

    const member = await resolveAttendanceMember({
      memberId: input.memberId ?? existingRecord.memberId,
    });
    const optimisticRecord = attendanceService.update(existingRecord, {
      ...input,
      memberId: member?.id ?? input.memberId ?? existingRecord.memberId,
    });

    set((state) => ({
      attendance: state.attendance.map((record) =>
        record.id === input.id ? optimisticRecord : record
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('Attendance updated');

    if (!isFirebaseDataSyncEnabled()) {
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const result = await attendanceService.updateAttendance(optimisticRecord, {
      ...input,
      memberId: member?.id ?? input.memberId ?? existingRecord.memberId,
    });

    if (result.error || !result.data) {
      logAttendanceSyncError('update', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      attendance: state.attendance.map((record) =>
        record.id === input.id ? result.data! : record
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },
}));
