export const batchTypes = ['morning', 'evening', 'kids', 'pt'] as const;

export type BatchType = (typeof batchTypes)[number];

export interface Batch {
  id: string;
  name: string;
  timeSlot: string;
  coach: string;
  capacity: number;
  enrolledCount: number;
  type: BatchType;
  active: boolean;
  days: string[];
}
