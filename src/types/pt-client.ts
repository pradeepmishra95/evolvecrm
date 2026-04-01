export const ptClientStatuses = ['active', 'completed', 'expired'] as const;
export type PTClientStatus = (typeof ptClientStatuses)[number];

export interface PTClient {
  id: string;
  memberId: string;
  trainerName: string;
  packageName: string;
  sessionsTotal: number;
  sessionsLeft: number;
  startDate: string;
  endDate: string;
  nextSessionAt?: string;
  status: PTClientStatus;
}
