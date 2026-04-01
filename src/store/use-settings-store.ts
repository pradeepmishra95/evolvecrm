import { create } from 'zustand';
import { toast } from 'sonner';
import type {
  GymProfileSetting,
  LeadStageSetting,
  MembershipPlanSetting,
  StaffUser,
} from '@/types/settings';
import {
  settingsService,
  type CreateMembershipPlanInput,
  type CreateStaffInput,
} from '@/features/settings/services/settings-service';
import {
  mockGymProfile,
  mockLeadStages,
  mockMembershipPlans,
  mockStaffUsers,
} from '@/data/mock/settings';

interface SettingsState {
  staff: StaffUser[];
  membershipPlans: MembershipPlanSetting[];
  leadStages: LeadStageSetting[];
  gymProfile: GymProfileSetting;

  createStaff: (input: CreateStaffInput) => void;
  updateStaff: (id: string, input: Partial<StaffUser>) => void;

  createMembershipPlan: (input: CreateMembershipPlanInput) => void;
  toggleMembershipPlan: (id: string) => void;

  updateGymProfile: (input: Partial<GymProfileSetting>) => void;
  createLeadStage: (label: string, value: string) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  staff: mockStaffUsers,
  membershipPlans: mockMembershipPlans,
  leadStages: mockLeadStages,
  gymProfile: mockGymProfile,

  createStaff(input) {
    const staff = settingsService.createStaff(input);
    set((s) => ({ staff: [staff, ...s.staff] }));
    toast.success('Staff member added');
  },

  updateStaff(id, input) {
    set((s) => ({
      staff: s.staff.map((st) =>
        st.id === id ? settingsService.updateStaff(st, { id, ...input }) : st
      ),
    }));
    toast.success('Staff updated');
  },

  createMembershipPlan(input) {
    const plan = settingsService.createMembershipPlan(input);
    set((s) => ({ membershipPlans: [plan, ...s.membershipPlans] }));
    toast.success('Membership plan created');
  },

  toggleMembershipPlan(id) {
    set((s) => ({
      membershipPlans: s.membershipPlans.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }));
    toast.success('Membership plan toggled');
  },

  updateGymProfile(input) {
    set({
      gymProfile: settingsService.updateGymProfile({
        ...get().gymProfile,
        ...input,
      }),
    });
    toast.success('Gym profile updated');
  },

  createLeadStage(label, value) {
    const ls = settingsService.createLeadStage(label, value);
    set((s) => ({ leadStages: [ls, ...s.leadStages] }));
    toast.success('Lead stage added');
  },
}));
