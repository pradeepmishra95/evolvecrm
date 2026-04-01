import { create } from 'zustand';
import { toast } from 'sonner';
import { mockRenewals } from '@/data/mock/renewals';
import {
  renewalsService,
  type CreateRenewalInput,
  type UpdateRenewalInput,
} from '@/features/renewals/services/renewals-service';
import { isFirebaseDataSyncEnabled } from '@/lib/firebase/config';
import { useMemberStore } from '@/store/use-member-store';
import type { MemberPlan } from '@/types/member';
import type { RenewalRecord, RenewalStatus } from '@/types/renewal';

type RenewalsDataSource = 'mock' | 'firebase';

const logRenewalSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[renewals] ${action} sync failed`, error);
};

interface RenewalStoreState {
  renewals: RenewalRecord[];
  search: string;
  statusFilter: 'all' | RenewalStatus;
  planFilter: 'all' | MemberPlan;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: RenewalsDataSource;
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | RenewalStatus) => void;
  setPlanFilter: (value: 'all' | MemberPlan) => void;
  fetchRenewals: () => Promise<void>;
  createRenewalAsync: (input: CreateRenewalInput) => Promise<void>;
  updateRenewalAsync: (input: UpdateRenewalInput) => Promise<void>;
  markRenewed: (id: string) => Promise<void>;
}

const resolveRenewalMember = async (
  input: Pick<CreateRenewalInput | UpdateRenewalInput, 'memberId' | 'memberName' | 'phone'>
) => {
  const memberStore = useMemberStore.getState();

  if (isFirebaseDataSyncEnabled() && !memberStore.hasFetched) {
    await memberStore.fetchMembers();
  }

  const normalizedName = input.memberName?.trim().toLowerCase();
  const normalizedPhone = input.phone?.trim();

  return useMemberStore
    .getState()
    .members.find((member) => {
      if (input.memberId && member.id === input.memberId) {
        return true;
      }

      if (normalizedPhone && member.phone === normalizedPhone) {
        return true;
      }

      return Boolean(
        normalizedName && member.name.trim().toLowerCase() === normalizedName
      );
    });
};

export const useRenewalStore = create<RenewalStoreState>((set, get) => ({
  renewals: mockRenewals,
  search: '',
  statusFilter: 'all',
  planFilter: 'all',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  setPlanFilter: (value) => set({ planFilter: value }),

  fetchRenewals: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    if (!isFirebaseDataSyncEnabled()) {
      set({
        renewals: state.renewals.length > 0 ? state.renewals : mockRenewals,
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

    const members = useMemberStore.getState().members;
    const result = await renewalsService.getAllRenewals(members, state.renewals);

    if (result.error) {
      logRenewalSyncError('fetch', result.error);
      set((currentState) => ({
        renewals: currentState.renewals.length > 0 ? currentState.renewals : mockRenewals,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set({
      renewals: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    });
  },

  createRenewalAsync: async (input) => {
    const member = await resolveRenewalMember(input);
    const optimisticRenewal = renewalsService.create({
      ...input,
      memberId: member?.id ?? input.memberId,
      memberName: member?.name ?? input.memberName,
      phone: member?.phone ?? input.phone,
      program: member?.program ?? input.program,
      currentPlan: member?.plan ?? input.currentPlan,
      expiryDate: member?.expiryDate ?? input.expiryDate,
    });

    set((state) => ({
      renewals: [optimisticRenewal, ...state.renewals],
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('Renewal added');

    if (!isFirebaseDataSyncEnabled() || !member?.id) {
      if (isFirebaseDataSyncEnabled() && !member?.id) {
        logRenewalSyncError(
          'create',
          new Error('Unable to resolve member_id for renewal sync.')
        );
      }

      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const members = useMemberStore.getState().members;
    const result = await renewalsService.createRenewal(
      {
        ...input,
        memberId: member.id,
        memberName: member.name,
        phone: member.phone,
        program: member.program,
        currentPlan: member.plan,
        expiryDate: member.expiryDate,
      },
      members,
      optimisticRenewal
    );

    if (result.error || !result.data) {
      logRenewalSyncError('create', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      renewals: state.renewals.map((renewal) =>
        renewal.id === optimisticRenewal.id ? result.data! : renewal
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updateRenewalAsync: async (input) => {
    const existingRenewal = get().renewals.find(
      (renewal) => renewal.id === input.id
    );

    if (!existingRenewal) {
      return;
    }

    const member = await resolveRenewalMember({
      memberId: input.memberId ?? existingRenewal.memberId,
      memberName: input.memberName ?? existingRenewal.memberName,
      phone: input.phone ?? existingRenewal.phone,
    });

    const optimisticRenewal = renewalsService.update(existingRenewal, {
      ...input,
      memberId: member?.id ?? input.memberId ?? existingRenewal.memberId,
      memberName: member?.name ?? input.memberName ?? existingRenewal.memberName,
      phone: member?.phone ?? input.phone ?? existingRenewal.phone,
      program: member?.program ?? input.program ?? existingRenewal.program,
      currentPlan: member?.plan ?? input.currentPlan ?? existingRenewal.currentPlan,
      expiryDate: input.expiryDate ?? existingRenewal.expiryDate,
    });

    set((state) => ({
      renewals: state.renewals.map((renewal) =>
        renewal.id === input.id ? optimisticRenewal : renewal
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('Renewal updated');

    if (!isFirebaseDataSyncEnabled() || !(member?.id ?? existingRenewal.memberId)) {
      if (isFirebaseDataSyncEnabled() && !(member?.id ?? existingRenewal.memberId)) {
        logRenewalSyncError(
          'update',
          new Error('Unable to resolve member_id for renewal sync.')
        );
      }

      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const members = useMemberStore.getState().members;
    const result = await renewalsService.updateRenewal(
      optimisticRenewal,
      {
        ...input,
        memberId: member?.id ?? existingRenewal.memberId,
        expiryDate: optimisticRenewal.expiryDate,
      },
      members
    );

    if (result.error || !result.data) {
      logRenewalSyncError('update', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      renewals: state.renewals.map((renewal) =>
        renewal.id === input.id ? result.data! : renewal
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  markRenewed: async (id) => {
    const existing = get().renewals.find((renewal) => renewal.id === id);
    if (!existing || existing.renewalStatus === 'renewed') {
      return;
    }

    const nextRenewal = renewalsService.markRenewed(existing);

    await get().updateRenewalAsync({
      id,
      memberId: nextRenewal.memberId,
      memberName: nextRenewal.memberName,
      phone: nextRenewal.phone,
      program: nextRenewal.program,
      currentPlan: nextRenewal.currentPlan,
      expiryDate: nextRenewal.expiryDate,
      amount: nextRenewal.amount,
      renewalStatus: 'renewed',
    });

    const member = await resolveRenewalMember({
      memberId: nextRenewal.memberId,
      memberName: nextRenewal.memberName,
      phone: nextRenewal.phone,
    });

    if (member) {
      await useMemberStore.getState().updateMemberAsync({
        id: member.id,
        expiryDate: nextRenewal.expiryDate,
        status: 'active',
      });
    } else if (isFirebaseDataSyncEnabled()) {
      logRenewalSyncError(
        'member-update',
        new Error('Unable to resolve member for renewal expiry sync.')
      );
    }
  },
}));
