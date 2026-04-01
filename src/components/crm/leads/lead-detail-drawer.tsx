'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatLeadStage, getLeadStageBadgeVariant } from '@/lib/lead';
import { useLeadStore } from '@/store/use-lead-store';
import { ClientTime } from '@/components/ui/client-time';

interface LeadDetailFormValues {
  assignedTo: string;
  followUpDate: string;
  notes: string;
}

export function LeadDetailDrawer() {
  const leads = useLeadStore((state) => state.leads);
  const selectedLeadId = useLeadStore((state) => state.selectedLeadId);
  const setSelectedLeadId = useLeadStore((state) => state.setSelectedLeadId);
  const updateLeadAsync = useLeadStore((state) => state.updateLeadAsync);

  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? null;

  const { register, handleSubmit, reset } = useForm<LeadDetailFormValues>({
    defaultValues: {
      assignedTo: '',
      followUpDate: '',
      notes: '',
    },
  });

  React.useEffect(() => {
    reset({
      assignedTo: selectedLead?.assignedTo ?? '',
      followUpDate: selectedLead?.followUpDate ?? '',
      notes: selectedLead?.notes ?? '',
    });
  }, [selectedLead, reset]);

  const onSubmit = async (values: LeadDetailFormValues) => {
    if (!selectedLead) return;

    await updateLeadAsync({
      id: selectedLead.id,
      assignedTo: values.assignedTo,
      followUpDate: values.followUpDate,
      notes: values.notes,
    });
  };

  return (
    <Drawer
      open={Boolean(selectedLead)}
      onClose={() => setSelectedLeadId(null)}
      title={selectedLead?.name ?? 'Lead Details'}
      description={selectedLead ? `${selectedLead.phone} • ${selectedLead.source}` : ''}
    >
      {selectedLead ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={getLeadStageBadgeVariant(selectedLead.stage)}>
              {formatLeadStage(selectedLead.stage)}
            </Badge>
            <Badge variant="neutral">{selectedLead.source}</Badge>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label htmlFor="assignedTo" className="text-sm font-medium">
                Assigned To
              </label>
              <Input
                id="assignedTo"
                placeholder="Reception / Sales"
                {...register('assignedTo')}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="followUpDate" className="text-sm font-medium">
                Follow-up Date
              </label>
              <Input id="followUpDate" type="date" {...register('followUpDate')} />
            </div>

            <div className="space-y-2">
              <label htmlFor="notes" className="text-sm font-medium">
                Notes
              </label>
              <Textarea
                id="notes"
                placeholder="Goals, budget, preferred batch, objections..."
                {...register('notes')}
              />
            </div>

            <div className="grid gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--muted)]">Created At</span>
                <span className="text-sm">
                  <ClientTime iso={selectedLead.createdAt} />
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--muted)]">Updated At</span>
                <span className="text-sm">
                  <ClientTime iso={selectedLead.updatedAt} />
                </span>
              </div>
            </div>

            <Button type="submit" className="w-full">
              Save Changes
            </Button>
          </form>
        </div>
      ) : null}
    </Drawer>
  );
}

export default LeadDetailDrawer;
