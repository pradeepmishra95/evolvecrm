import { create } from 'zustand';
import { toast } from 'sonner';
import { mockMembers } from '@/data/mock/members';
import {
  membersService,
  type CreateMemberInput,
  type UpdateMemberInput,
} from '@/features/members/services/members-service';
import type { Lead } from '@/types/lead';
import type { Member, MemberProgram, MemberStatus } from '@/types/member';

interface ConvertLeadToMemberInput {
  lead: Pick<Lead, 'name' | 'phone'>;
  membership: Omit<CreateMemberInput, 'name' | 'phone'>;
}

type MembersDataSource = 'mock' | 'firebase';

interface CreateMemberOptions {
  successMessage?: string;
}

const logMemberSyncError = (action: string, error: Error | null) => {
  if (!error) {
    return;
  }

  console.error(`[members] ${action} sync failed`, error);
};

interface MemberStoreState {
  members: Member[];
  search: string;
  statusFilter: 'all' | MemberStatus;
  programFilter: 'all' | MemberProgram;
  selectedMemberId: string | null;
  isFetching: boolean;
  isSyncing: boolean;
  hasFetched: boolean;
  dataSource: MembersDataSource;
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | MemberStatus) => void;
  setProgramFilter: (value: 'all' | MemberProgram) => void;
  setSelectedMemberId: (id: string | null) => void;
  fetchMembers: () => Promise<void>;
  createMember: (input: CreateMemberInput) => Member;
  createMemberAsync: (
    input: CreateMemberInput,
    options?: CreateMemberOptions
  ) => Promise<Member>;
  convertLeadToMember: (input: ConvertLeadToMemberInput) => Promise<Member>;
  updateMember: (input: UpdateMemberInput) => void;
  updateMemberAsync: (input: UpdateMemberInput) => Promise<void>;
}

export const useMemberStore = create<MemberStoreState>((set, get) => ({
  members: mockMembers,
  search: '',
  statusFilter: 'all',
  programFilter: 'all',
  selectedMemberId: null,
  isFetching: false,
  isSyncing: false,
  hasFetched: false,
  dataSource: 'mock',

  setSearch: (value) => set({ search: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),
  setProgramFilter: (value) => set({ programFilter: value }),
  setSelectedMemberId: (id) => set({ selectedMemberId: id }),

  fetchMembers: async () => {
    const state = get();

    if (state.isFetching) {
      return;
    }

    set({ isFetching: true });

    const result = await membersService.getAllMembers();

    if (result.error) {
      logMemberSyncError('fetch', result.error);
      set((currentState) => ({
        members: currentState.members.length > 0 ? currentState.members : mockMembers,
        isFetching: false,
        hasFetched: true,
        dataSource: 'mock',
      }));
      return;
    }

    set((currentState) => ({
      members: result.data.map((member) => {
        const fallbackMember = currentState.members.find(
          (item) => item.id === member.id || item.phone === member.phone
        );

        return fallbackMember
          ? {
              ...member,
              price: fallbackMember.price,
            }
          : member;
      }),
      selectedMemberId: result.data.some(
        (member) => member.id === currentState.selectedMemberId
      )
        ? currentState.selectedMemberId
        : null,
      isFetching: false,
      hasFetched: true,
      dataSource: 'firebase',
    }));
  },

  createMember: (input) => {
    const newMember = membersService.create(input);

    set((state) => ({
      members: [newMember, ...state.members],
    }));

    toast.success('Member created successfully');
    return newMember;
  },

  createMemberAsync: async (input, options) => {
    const optimisticMember = membersService.create(input);

    set((state) => ({
      members: [optimisticMember, ...state.members],
      isSyncing: true,
      hasFetched: true,
      dataSource: state.dataSource,
    }));

    toast.success(options?.successMessage ?? 'Member created successfully');

    const result = await membersService.createMember(input, optimisticMember);

    if (result.error || !result.data) {
      logMemberSyncError('create', result.error);
      set({ isSyncing: false });
      return optimisticMember;
    }

    set((state) => ({
      members: state.members.map((member) =>
        member.id === optimisticMember.id ? result.data! : member
      ),
      selectedMemberId:
        state.selectedMemberId === optimisticMember.id
          ? result.data!.id
          : state.selectedMemberId,
      isSyncing: false,
      dataSource: 'firebase',
    }));

    return result.data;
  },

  convertLeadToMember: async ({ lead, membership }) => {
    if (!get().hasFetched) {
      await get().fetchMembers();
    }

    const existingMember = get().members.find((item) => item.phone === lead.phone);

    if (existingMember) {
      set({ selectedMemberId: existingMember.id });
      toast.info('Member already exists for this phone number');
      return existingMember;
    }

    const createdMember = await get().createMemberAsync(
      {
        name: lead.name,
        phone: lead.phone,
        ...membership,
      },
      {
        successMessage: 'Lead converted to member',
      }
    );

    set({ selectedMemberId: createdMember.id });
    return createdMember;
  },

  updateMember: (input) =>
    set((state) => {
      const member = state.members.find((item) => item.id === input.id);
      if (!member) return state;

      toast.success('Member updated');

      return {
        members: state.members.map((item) =>
          item.id === input.id ? membersService.update(item, input) : item
        ),
      };
    }),

  updateMemberAsync: async (input) => {
    const existingMember = get().members.find((member) => member.id === input.id);

    if (!existingMember) {
      return;
    }

    const optimisticMember = membersService.update(existingMember, input);

    set((state) => ({
      members: state.members.map((member) =>
        member.id === input.id ? optimisticMember : member
      ),
      isSyncing: true,
      hasFetched: true,
      dataSource: state.dataSource,
    }));

    toast.success('Member updated');

    const result = await membersService.updateMember(optimisticMember, input);

    if (result.error || !result.data) {
      logMemberSyncError('update', result.error);
      set({ isSyncing: false });
      return;
    }

    set((state) => ({
      members: state.members.map((member) =>
        member.id === input.id ? result.data! : member
      ),
      isSyncing: false,
      dataSource: 'firebase',
    }));
  },
}));
