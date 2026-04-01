import { create } from 'zustand';
import { toast } from 'sonner';
import { mockPayments } from '@/data/mock/payments';
import {
  paymentsService,
  type CreatePaymentInput,
  type UpdatePaymentInput,
} from '@/features/payments/services/payments-service';
import { isFirebaseDataSyncEnabled } from '@/lib/firebase/config';
import { useMemberStore } from '@/store/use-member-store';
import type { Payment, PaymentMethod, PaymentStatus } from '@/types/payment';

type PaymentsDataSource = 'mock' | 'firebase';

const logPaymentSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[payments] ${action} sync failed`, error);
};

interface PaymentStoreState {
  payments: Payment[];
  search: string;
  statusFilter: 'all' | PaymentStatus;
  methodFilter: 'all' | PaymentMethod;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: PaymentsDataSource;
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | PaymentStatus) => void;
  setMethodFilter: (value: 'all' | PaymentMethod) => void;
  fetchPayments: () => Promise<void>;
  createPayment: (input: CreatePaymentInput) => void;
  createPaymentAsync: (input: CreatePaymentInput) => Promise<void>;
  updatePayment: (input: UpdatePaymentInput) => void;
  updatePaymentAsync: (input: UpdatePaymentInput) => Promise<void>;
}

const resolvePaymentMember = async (
  input: Pick<CreatePaymentInput | UpdatePaymentInput, 'memberId' | 'memberName' | 'phone'>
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

export const usePaymentStore = create<PaymentStoreState>((set, get) => ({
  payments: mockPayments,
  search: '',
  statusFilter: 'all',
  methodFilter: 'all',
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  setMethodFilter: (value) => set({ methodFilter: value }),

  fetchPayments: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    if (!isFirebaseDataSyncEnabled()) {
      set({
        payments: state.payments.length > 0 ? state.payments : mockPayments,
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
    const result = await paymentsService.getAllPayments(members);

    if (result.error) {
      logPaymentSyncError('fetch', result.error);
      set((currentState) => ({
        payments: currentState.payments.length > 0 ? currentState.payments : mockPayments,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set({
      payments: result.data,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    });
  },

  createPayment: (input) =>
    set((state) => {
      const newPayment = paymentsService.create(input);
      toast.success('Payment recorded');

      return {
        payments: [newPayment, ...state.payments],
      };
    }),

  createPaymentAsync: async (input) => {
    const member = await resolvePaymentMember(input);
    const optimisticPayment = paymentsService.create({
      ...input,
      memberId: member?.id ?? input.memberId,
      memberName: member?.name ?? input.memberName,
      phone: member?.phone ?? input.phone,
    });

    set((state) => ({
      payments: [optimisticPayment, ...state.payments],
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('Payment recorded');

    if (!isFirebaseDataSyncEnabled() || !member?.id) {
      if (isFirebaseDataSyncEnabled() && !member?.id) {
        logPaymentSyncError(
          'create',
          new Error('Unable to resolve member_id for payment sync.')
        );
      }

      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const members = useMemberStore.getState().members;
    const result = await paymentsService.createPayment(
      {
        ...input,
        memberId: member.id,
        memberName: member.name,
        phone: member.phone,
      },
      members,
      optimisticPayment
    );

    if (result.error || !result.data) {
      logPaymentSyncError('create', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      payments: state.payments.map((payment) =>
        payment.id === optimisticPayment.id ? result.data! : payment
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },

  updatePayment: (input) =>
    set((state) => {
      const existingPayment = state.payments.find(
        (payment) => payment.id === input.id
      );

      if (!existingPayment) {
        return state;
      }

      toast.success('Payment updated');

      return {
        payments: state.payments.map((payment) =>
          payment.id === input.id
            ? paymentsService.update(existingPayment, input)
            : payment
        ),
      };
    }),

  updatePaymentAsync: async (input) => {
    const existingPayment = get().payments.find(
      (payment) => payment.id === input.id
    );

    if (!existingPayment) {
      return;
    }

    const member = await resolvePaymentMember({
      memberId: input.memberId ?? existingPayment.memberId,
      memberName: input.memberName ?? existingPayment.memberName,
      phone: input.phone ?? existingPayment.phone,
    });

    const optimisticPayment = paymentsService.update(existingPayment, {
      ...input,
      memberId: member?.id ?? input.memberId ?? existingPayment.memberId,
      memberName: member?.name ?? input.memberName ?? existingPayment.memberName,
      phone: member?.phone ?? input.phone ?? existingPayment.phone,
    });

    set((state) => ({
      payments: state.payments.map((payment) =>
        payment.id === input.id ? optimisticPayment : payment
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: isFirebaseDataSyncEnabled() ? state.dataSource : 'mock',
    }));
    toast.success('Payment updated');

    if (!isFirebaseDataSyncEnabled() || !(member?.id ?? existingPayment.memberId)) {
      if (isFirebaseDataSyncEnabled() && !(member?.id ?? existingPayment.memberId)) {
        logPaymentSyncError(
          'update',
          new Error('Unable to resolve member_id for payment sync.')
        );
      }

      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    const members = useMemberStore.getState().members;
    const result = await paymentsService.updatePayment(
      optimisticPayment,
      {
        ...input,
        memberId: member?.id ?? existingPayment.memberId,
      },
      members
    );

    if (result.error || !result.data) {
      logPaymentSyncError('update', result.error);
      set({ isSyncing: false, dataSource: 'mock' });
      return;
    }

    set((state) => ({
      payments: state.payments.map((payment) =>
        payment.id === input.id ? result.data! : payment
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },
}));
