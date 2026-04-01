import type {
  GymProfileSetting,
  LeadStageSetting,
  MembershipPlanSetting,
  StaffUser,
} from '@/types/settings';

export const mockStaffUsers: StaffUser[] = [
  {
    id: 'staff_1',
    name: 'Admin User',
    email: 'admin@gymcrm.com',
    phone: '9876543210',
    role: 'admin',
    status: 'active',
  },
  {
    id: 'staff_2',
    name: 'Riya Sharma',
    email: 'riya@gymcrm.com',
    phone: '9988776655',
    role: 'sales',
    status: 'active',
  },
  {
    id: 'staff_3',
    name: 'Coach Aman',
    email: 'aman@gymcrm.com',
    phone: '9870001111',
    role: 'coach',
    status: 'active',
  },
];

export const mockLeadStages: LeadStageSetting[] = [
  { id: 'ls_1', label: 'New', value: 'new', color: 'neutral' },
  { id: 'ls_2', label: 'Contacted', value: 'contacted', color: 'info' },
  { id: 'ls_3', label: 'Visit Booked', value: 'visit-booked', color: 'info' },
  { id: 'ls_4', label: 'Trial Done', value: 'trial-done', color: 'warning' },
  { id: 'ls_5', label: 'Negotiation', value: 'negotiation', color: 'warning' },
  { id: 'ls_6', label: 'Converted', value: 'converted', color: 'success' },
  { id: 'ls_7', label: 'Lost', value: 'lost', color: 'danger' },
];

export const mockMembershipPlans: MembershipPlanSetting[] = [
  {
    id: 'plan_1',
    name: 'MMA Monthly',
    program: 'mma',
    duration: 'monthly',
    price: 4999,
    active: true,
  },
  {
    id: 'plan_2',
    name: 'MMA Quarterly',
    program: 'mma',
    duration: 'quarterly',
    price: 11999,
    active: true,
  },
  {
    id: 'plan_3',
    name: 'PT 12 Sessions',
    program: 'pt',
    duration: 'monthly',
    price: 14999,
    active: true,
  },
];

export const mockGymProfile: GymProfileSetting = {
  gymName: 'Gym CRM',
  brandName: 'Evolve MMA & Calisthenics',
  phone: '9876543210',
  email: 'contact@gymcrm.com',
  address: 'Malad West, Mumbai',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
};
