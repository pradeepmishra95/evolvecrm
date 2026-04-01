'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import PTProgressBar from '@/components/crm/pt-clients/pt-progress-bar';
import {
  formatNextSession,
  formatPTClientStatus,
  getPTClientStatusBadgeVariant,
  getPTProgress,
} from '@/lib/pt-client';
import { formatMemberProgram } from '@/lib/member';
import { useMemberStore } from '@/store/use-member-store';
import { usePTClientStore } from '@/store/use-pt-client-store';
import type { PTClient } from '@/types/pt-client';

interface PTClientDetailFormValues {
  trainerName: string;
  packageName: string;
  sessionsTotal: number;
  sessionsLeft: number;
  startDate: string;
  endDate: string;
  nextSessionAt?: string;
  status: PTClient['status'];
}

export function PTClientDetailDrawer() {
  const clients = usePTClientStore((state) => state.clients);
  const selectedClientId = usePTClientStore((state) => state.selectedClientId);
  const setSelectedClientId = usePTClientStore((state) => state.setSelectedClientId);
  const updatePTClientAsync = usePTClientStore((state) => state.updatePTClientAsync);
  const consumeSession = usePTClientStore((state) => state.useSession);
  const members = useMemberStore((state) => state.members);

  const selectedClient = clients.find((item) => item.id === selectedClientId) ?? null;
  const member = selectedClient
    ? members.find((item) => item.id === selectedClient.memberId) ?? null
    : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<PTClientDetailFormValues>({
    defaultValues: {
      trainerName: '',
      packageName: '',
      sessionsTotal: 0,
      sessionsLeft: 0,
      startDate: '',
      endDate: '',
      nextSessionAt: '',
      status: 'active',
    },
  });

  React.useEffect(() => {
    reset({
      trainerName: selectedClient?.trainerName ?? '',
      packageName: selectedClient?.packageName ?? '',
      sessionsTotal: selectedClient?.sessionsTotal ?? 0,
      sessionsLeft: selectedClient?.sessionsLeft ?? 0,
      startDate: selectedClient?.startDate ?? '',
      endDate: selectedClient?.endDate ?? '',
      nextSessionAt: selectedClient?.nextSessionAt ?? '',
      status: selectedClient?.status ?? 'active',
    });
  }, [selectedClient, reset]);

  const onSubmit = async (values: PTClientDetailFormValues) => {
    if (!selectedClient) return;

    await updatePTClientAsync({
      id: selectedClient.id,
      memberId: selectedClient.memberId,
      trainerName: values.trainerName,
      packageName: values.packageName,
      sessionsTotal: Number(values.sessionsTotal),
      sessionsLeft: Number(values.sessionsLeft),
      startDate: values.startDate,
      endDate: values.endDate,
      nextSessionAt: values.nextSessionAt || undefined,
      status: values.status,
    });
  };

  return (
    <Drawer
      open={Boolean(selectedClient)}
      onClose={() => setSelectedClientId(null)}
      title={member?.name ?? 'PT Client Details'}
      description={member ? `${member.phone} • ${selectedClient?.trainerName}` : ''}
    >
      {selectedClient ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={getPTClientStatusBadgeVariant(selectedClient.status)}>
              {formatPTClientStatus(selectedClient.status)}
            </Badge>
            <Badge variant="neutral">{selectedClient.packageName}</Badge>
            <Badge variant="info">{getPTProgress(selectedClient)}% completed</Badge>
            {member ? <Badge variant="neutral">{formatMemberProgram(member.program)}</Badge> : null}
          </div>

          <div className="grid gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Trainer</p>
              <p className="mt-2 text-sm font-medium">{selectedClient.trainerName}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Sessions Left</p>
              <p className="mt-2 text-sm font-medium">{selectedClient.sessionsLeft}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Next Session</p>
              <p className="mt-2 text-sm font-medium">{formatNextSession(selectedClient.nextSessionAt)}</p>
            </div>
          </div>

          <PTProgressBar client={selectedClient} />

          <Button
            type="button"
            className="w-full"
            onClick={() => void consumeSession(selectedClient.id)}
            disabled={selectedClient.sessionsLeft <= 0}
          >
            Use 1 Session
          </Button>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label htmlFor="trainerName" className="text-sm font-medium">
                Trainer Name
              </label>
              <Input id="trainerName" {...register('trainerName')} />
            </div>

            <div className="space-y-2">
              <label htmlFor="packageName" className="text-sm font-medium">
                Package Name
              </label>
              <Input id="packageName" {...register('packageName')} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="sessionsTotal" className="text-sm font-medium">
                  Sessions Total
                </label>
                <Input
                  id="sessionsTotal"
                  type="number"
                  {...register('sessionsTotal', { valueAsNumber: true })}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="sessionsLeft" className="text-sm font-medium">
                  Sessions Left
                </label>
                <Input
                  id="sessionsLeft"
                  type="number"
                  {...register('sessionsLeft', { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="startDate" className="text-sm font-medium">
                  Start Date
                </label>
                <Input id="startDate" type="date" {...register('startDate')} />
              </div>

              <div className="space-y-2">
                <label htmlFor="endDate" className="text-sm font-medium">
                  End Date
                </label>
                <Input id="endDate" type="date" {...register('endDate')} />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="nextSessionAt" className="text-sm font-medium">
                Next Session
              </label>
              <Input id="nextSessionAt" type="datetime-local" {...register('nextSessionAt')} />
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium">
                Status
              </label>
              <Select id="status" {...register('status')}>
                <option value="active" className="bg-[var(--panel)] text-[var(--text)]">
                  Active
                </option>
                <option value="completed" className="bg-[var(--panel)] text-[var(--text)]">
                  Completed
                </option>
                <option value="expired" className="bg-[var(--panel)] text-[var(--text)]">
                  Expired
                </option>
              </Select>
            </div>

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </form>
        </div>
      ) : null}
    </Drawer>
  );
}
