import { create } from 'zustand';
import { toast } from 'sonner';
import { mockBatches } from '@/data/mock/batches';
import {
  batchesService,
  type CreateBatchInput,
} from '@/features/batches/services/batches-service';
import type { Batch, BatchType } from '@/types/batch';

interface BatchStoreState {
  batches: Batch[];
  search: string;
  typeFilter: 'all' | BatchType;
  statusFilter: 'all' | 'active' | 'inactive';
  setSearch: (value: string) => void;
  setTypeFilter: (value: 'all' | BatchType) => void;
  setStatusFilter: (value: 'all' | 'active' | 'inactive') => void;
  createBatch: (input: CreateBatchInput) => void;
  toggleBatchStatus: (id: string) => void;
}

export const useBatchStore = create<BatchStoreState>((set) => ({
  batches: mockBatches,
  search: '',
  typeFilter: 'all',
  statusFilter: 'all',

  setSearch: (value) => set({ search: value }),
  setTypeFilter: (value) => set({ typeFilter: value }),
  setStatusFilter: (value) => set({ statusFilter: value }),

  createBatch: (input) =>
    set((state) => {
      const newBatch = batchesService.create(input);
      toast.success('Batch created');

      return {
        batches: [newBatch, ...state.batches],
      };
    }),

  toggleBatchStatus: (id) =>
    set((state) => {
      const existing = state.batches.find((batch) => batch.id === id);
      if (!existing) return state;

      toast.success(existing.active ? 'Batch moved to inactive' : 'Batch activated');

      return {
        batches: state.batches.map((batch) =>
          batch.id === id ? batchesService.toggleStatus(batch) : batch
        ),
      };
    }),
}));
