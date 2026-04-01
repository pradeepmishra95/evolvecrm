export const activityModules = [
  'dashboard',
  'leads',
  'members',
  'trials',
  'payments',
  'renewals',
  'pt',
  'pt-clients',
  'batches',
  'staff',
  'attendance',
  'reports',
  'system',
] as const;
export type ActivityModule = (typeof activityModules)[number];

export const activitySeverities = ['success', 'info', 'warning', 'danger'] as const;
export type ActivitySeverity = (typeof activitySeverities)[number];

export interface ActivityLogEntry {
  id: string;
  actor: string;
  action: string;
  module: ActivityModule;
  description: string;
  timestamp: string;
  severity: ActivitySeverity;
}
