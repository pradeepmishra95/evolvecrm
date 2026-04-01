import { create } from 'zustand';
import { toast } from 'sonner';
import { mockStaff } from '@/data/mock/staff';
import {
  staffService,
  type CreateStaffMemberInput,
} from '@/features/staff/services/staff-service';
import type { StaffRole } from '@/types/settings';
import type { StaffMember, StaffStatus } from '@/types/staff';

interface StaffStoreState {
  staff: StaffMember[];
  search: string;
  roleFilter: 'all' | StaffRole;
  statusFilter: 'all' | StaffStatus;
  setSearch: (value: string) => void;
  setRoleFilter: (value: 'all' | StaffRole) => void;
  setStatusFilter: (value: 'all' | StaffStatus) => void;
  createStaffMember: (input: CreateStaffMemberInput) => void;
  toggleStaffStatus: (id: string) => void;
}

export const useStaffStore = create<StaffStoreState>((set) => ({
  staff: mockStaff,
  search: '',
  roleFilter: 'all',
  statusFilter: 'all',

  setSearch: (value) => set({ search: value }),
  setRoleFilter: (value) => set({ roleFilter: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),

  createStaffMember: (input) =>
    set((state) => {
      const newMember = staffService.create(input);
      toast.success('Staff member added');

      return {
        staff: [newMember, ...state.staff],
      };
    }),

  toggleStaffStatus: (id) =>
    set((state) => {
      const existing = state.staff.find((member) => member.id === id);
      if (!existing) return state;

      toast.success(
        existing.status === 'active'
          ? 'Staff member moved to inactive'
          : 'Staff member activated'
      );

      return {
        staff: state.staff.map((member) =>
          member.id === id ? staffService.toggleStatus(member) : member
        ),
      };
    }),
}));
