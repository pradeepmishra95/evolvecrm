import type { Batch, BatchType } from '@/types/batch';

export interface CreateBatchInput {
  name: string;
  timeSlot: string;
  coach: string;
  capacity: number;
  enrolledCount: number;
  type: BatchType;
  days: string[];
  active?: boolean;
}

export const batchesService = {
  create(input: CreateBatchInput): Batch {
    return {
      id: `batch_${crypto.randomUUID()}`,
      name: input.name.trim(),
      timeSlot: input.timeSlot.trim(),
      coach: input.coach.trim(),
      capacity: input.capacity,
      enrolledCount: input.enrolledCount,
      type: input.type,
      days: input.days.filter(Boolean),
      active: input.active ?? true,
    };
  },

  toggleStatus(batch: Batch): Batch {
    return {
      ...batch,
      active: !batch.active,
    };
  },
};
