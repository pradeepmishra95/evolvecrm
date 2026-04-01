import type {
  GymProfileSetting,
  LeadStageSetting,
  MembershipPlanSetting,
  StaffUser,
} from '@/types/settings';

export interface CreateStaffInput {
  name: string;
  email: string;
  phone: string;
  role: StaffUser['role'];
  status?: StaffUser['status'];
}

export interface UpdateStaffInput {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: StaffUser['role'];
  status?: StaffUser['status'];
}

export interface CreateMembershipPlanInput {
  name: string;
  program: MembershipPlanSetting['program'];
  duration: MembershipPlanSetting['duration'];
  price: number;
  active?: boolean;
}

export type UpdateGymProfileInput = GymProfileSetting;

export const settingsService = {
  createStaff(input: CreateStaffInput): StaffUser {
    return {
      id: `staff_${crypto.randomUUID()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      role: input.role,
      status: input.status ?? 'active',
    };
  },

  updateStaff(staff: StaffUser, input: UpdateStaffInput): StaffUser {
    return {
      ...staff,
      name: input.name?.trim() ?? staff.name,
      email: input.email?.trim() ?? staff.email,
      phone: input.phone?.trim() ?? staff.phone,
      role: input.role ?? staff.role,
      status: input.status ?? staff.status,
    };
  },

  createMembershipPlan(
    input: CreateMembershipPlanInput
  ): MembershipPlanSetting {
    return {
      id: `plan_${crypto.randomUUID()}`,
      name: input.name.trim(),
      program: input.program,
      duration: input.duration,
      price: input.price,
      active: input.active ?? true,
    };
  },

  updateGymProfile(input: UpdateGymProfileInput): GymProfileSetting {
    return {
      ...input,
      gymName: input.gymName.trim(),
      brandName: input.brandName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      address: input.address.trim(),
      currency: input.currency.trim(),
    };
  },

  createLeadStage(label: string, value: string): LeadStageSetting {
    return {
      id: `ls_${crypto.randomUUID()}`,
      label: label.trim(),
      value: value.trim(),
      color: 'neutral',
    };
  },
};
