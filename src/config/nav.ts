import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Bell,
  CalendarCheck2,
  CalendarRange,
  FileText,
  History,
  Inbox,
  LayoutDashboard,
  ListChecks,
  MessageCircleReply,
  MessageSquareText,
  Phone,
  PhoneCall,
  ReceiptText,
  RefreshCw,
  Settings,
  Shield,
  ShieldCheck,
  Star,
  UserCog,
  UserPlus,
  Users,
  UserSquare2,
} from 'lucide-react';
import { staffRoles, type StaffRole } from '@/types/settings';

export type UserRole = StaffRole;

export type NavGroupKey =
  | 'overview'
  | 'acquisition'
  | 'members'
  | 'finance'
  | 'operations'
  | 'comms'
  | 'system'
  | 'support';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: readonly UserRole[];
  badge?: string;
  group?: NavGroupKey;
}

export interface NavGroup {
  id: NavGroupKey;
  label: string;
}

export interface NavSection extends NavGroup {
  items: NavItem[];
}

const ALL_ROLES = staffRoles satisfies readonly UserRole[];
const ADMIN_ONLY_ROLES = ['admin'] satisfies readonly UserRole[];
const FRONT_DESK_ROLES = ['admin', 'sales', 'reception'] satisfies readonly UserRole[];
const MEMBER_ROLES = ['admin', 'sales', 'coach', 'reception'] satisfies readonly UserRole[];
const ATTENDANCE_ROLES = ['admin', 'coach', 'reception'] satisfies readonly UserRole[];
const PT_ROLES = ['admin', 'coach'] satisfies readonly UserRole[];
const OPERATIONS_ROLES = ['admin', 'coach', 'reception'] satisfies readonly UserRole[];

export const NAV_GROUPS = [
  { id: 'overview', label: 'Overview' },
  { id: 'acquisition', label: 'Acquisition' },
  { id: 'members', label: 'Members' },
  { id: 'finance', label: 'Finance' },
  { id: 'operations', label: 'Operations' },
  { id: 'comms', label: 'Comms' },
  { id: 'system', label: 'System' },
  { id: 'support', label: 'Support' },
] satisfies readonly NavGroup[];

export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ALL_ROLES,
    group: 'overview',
  },
  {
    label: 'Leads',
    href: '/leads',
    icon: UserSquare2,
    roles: FRONT_DESK_ROLES,
    group: 'acquisition',
  },
  {
    label: 'Trials',
    href: '/trials',
    icon: UserPlus,
    roles: FRONT_DESK_ROLES,
    group: 'acquisition',
  },
  {
    label: 'Members',
    href: '/members',
    icon: Users,
    roles: MEMBER_ROLES,
    group: 'members',
  },
  {
    label: 'Attendance',
    href: '/attendance',
    icon: CalendarCheck2,
    roles: ATTENDANCE_ROLES,
    group: 'members',
  },
  {
    label: 'PT Clients',
    href: '/pt-clients',
    icon: ShieldCheck,
    roles: PT_ROLES,
    group: 'members',
  },
  {
    label: 'Plans',
    href: '/plans',
    icon: ListChecks,
    roles: FRONT_DESK_ROLES,
    group: 'finance',
  },
  {
    label: 'Payments',
    href: '/payments',
    icon: ReceiptText,
    roles: FRONT_DESK_ROLES,
    group: 'finance',
  },
  {
    label: 'Renewals',
    href: '/renewals',
    icon: RefreshCw,
    roles: FRONT_DESK_ROLES,
    group: 'finance',
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: BarChart3,
    roles: ADMIN_ONLY_ROLES,
    group: 'finance',
  },
  {
    label: 'Batches',
    href: '/batches',
    icon: CalendarRange,
    roles: OPERATIONS_ROLES,
    group: 'operations',
  },
  {
    label: 'Staff',
    href: '/staff',
    icon: UserCog,
    roles: ADMIN_ONLY_ROLES,
    group: 'operations',
  },
  {
    label: 'Inbox',
    href: '/inbox',
    icon: Inbox,
    roles: FRONT_DESK_ROLES,
    group: 'comms',
  },
  {
    label: 'Auto Reply',
    href: '/auto-reply',
    icon: MessageCircleReply,
    roles: FRONT_DESK_ROLES,
    group: 'comms',
  },
  {
    label: 'Call Logs',
    href: '/call-logs',
    icon: Phone,
    roles: FRONT_DESK_ROLES,
    group: 'comms',
  },
  {
    label: 'Notifications',
    href: '/notifications',
    icon: Bell,
    roles: ALL_ROLES,
    group: 'comms',
  },
  {
    label: 'Activity Logs',
    href: '/activity-logs',
    icon: History,
    roles: ADMIN_ONLY_ROLES,
    group: 'system',
  },
  {
    label: 'Settings',
    href: '/settings',
    icon: Settings,
    roles: ADMIN_ONLY_ROLES,
    group: 'system',
  },
  {
    label: 'Feedback',
    href: '/feedback',
    icon: MessageSquareText,
    roles: ALL_ROLES,
    group: 'support',
  },
  {
    label: 'Contact',
    href: '/contact',
    icon: PhoneCall,
    roles: ALL_ROLES,
    group: 'support',
  },
  {
    label: 'Privacy',
    href: '/privacy',
    icon: Shield,
    roles: ALL_ROLES,
    group: 'support',
  },
  {
    label: 'Terms',
    href: '/terms',
    icon: FileText,
    roles: ALL_ROLES,
    group: 'support',
  },
  {
    label: 'Rate App',
    href: '/rate',
    icon: Star,
    roles: ALL_ROLES,
    group: 'support',
  },
] satisfies readonly NavItem[];

export function getNavSectionsForRole(role: UserRole): NavSection[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: NAV_ITEMS.filter(
      (item) =>
        item.group === group.id &&
        (item.roles as readonly UserRole[]).includes(role)
    ),
  })).filter((group) => group.items.length > 0);
}
