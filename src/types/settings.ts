export const staffRoles = ['admin', 'sales', 'coach', 'reception'] as const;
export const staffStatuses = ['active', 'inactive'] as const;

export type StaffRole = (typeof staffRoles)[number];
export type StaffStatus = (typeof staffStatuses)[number];

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
  status: StaffStatus;
}

export interface LeadStageSetting {
  id: string;
  label: string;
  value: string;
  color: 'default' | 'info' | 'warning' | 'success' | 'danger' | 'neutral';
}

export interface MembershipPlanSetting {
  id: string;
  name: string;
  program: 'mma' | 'calisthenics' | 'pt';
  duration: 'monthly' | 'quarterly' | 'half-yearly';
  price: number;
  active: boolean;
}

export interface GymProfileSetting {
  gymName: string;
  brandName: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  timezone: string;
}
