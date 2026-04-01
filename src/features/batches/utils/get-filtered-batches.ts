import type { Batch, BatchType } from '@/types/batch';

interface GetFilteredBatchesInput {
  batches: Batch[];
  search: string;
  typeFilter: 'all' | BatchType;
  statusFilter: 'all' | 'active' | 'inactive';
}

export function getFilteredBatches({
  batches,
  search,
  typeFilter,
  statusFilter,
}: GetFilteredBatchesInput) {
  const query = search.trim().toLowerCase();

  return batches.filter((batch) => {
    const matchesSearch =
      query.length === 0 ||
      batch.name.toLowerCase().includes(query) ||
      batch.coach.toLowerCase().includes(query) ||
      batch.timeSlot.toLowerCase().includes(query);

    const matchesType = typeFilter === 'all' || batch.type === typeFilter;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? batch.active : !batch.active);

    return matchesSearch && matchesType && matchesStatus;
  });
}
