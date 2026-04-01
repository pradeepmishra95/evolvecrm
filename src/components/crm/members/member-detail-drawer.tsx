'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  formatMemberId,
  formatMemberPlan,
  formatMemberProgram,
  formatMemberStatus,
  getMemberLifecycleTag,
  getMemberStatusBadgeVariant,
} from '@/lib/member';
import { useMemberStore } from '@/store/use-member-store';
import type { MemberPlan, MemberProgram, MemberStatus } from '@/types/member';

interface MemberDetailFormValues {
  program: MemberProgram;
  plan: MemberPlan;
  price: number;
  joinDate: string;
  expiryDate: string;
  status: MemberStatus;
}

const programOptions: MemberProgram[] = ['mma', 'calisthenics', 'pt'];
const planOptions: MemberPlan[] = ['monthly', 'quarterly', 'half-yearly'];
const statusOptions: MemberStatus[] = ['active', 'frozen', 'expired'];

export function MemberDetailDrawer() {
  const members = useMemberStore((state) => state.members);
  const selectedMemberId = useMemberStore((state) => state.selectedMemberId);
  const setSelectedMemberId = useMemberStore((state) => state.setSelectedMemberId);
  const updateMemberAsync = useMemberStore((state) => state.updateMemberAsync);

  const selectedMember = members.find((member) => member.id === selectedMemberId) ?? null;

  const { register, handleSubmit, reset } = useForm<MemberDetailFormValues>({
    defaultValues: {
      program: 'mma',
      plan: 'monthly',
      price: 0,
      joinDate: '',
      expiryDate: '',
      status: 'active',
    },
  });

  React.useEffect(() => {
    reset({
      program: selectedMember?.program ?? 'mma',
      plan: selectedMember?.plan ?? 'monthly',
      price: selectedMember?.price ?? 0,
      joinDate: selectedMember?.joinDate ?? '',
      expiryDate: selectedMember?.expiryDate ?? '',
      status: selectedMember?.status ?? 'active',
    });
  }, [selectedMember, reset]);

  const onSubmit = async (values: MemberDetailFormValues) => {
    if (!selectedMember) return;

    await updateMemberAsync({
      id: selectedMember.id,
      program: values.program,
      plan: values.plan,
      price: Number(values.price),
      joinDate: values.joinDate,
      expiryDate: values.expiryDate,
      status: values.status,
    });
  };

  return (
    <Drawer
      open={Boolean(selectedMember)}
      onClose={() => setSelectedMemberId(null)}
      title={selectedMember?.name ?? 'Member Details'}
      description={selectedMember ? `${selectedMember.phone}` : ''}
    >
      {selectedMember ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant={getMemberStatusBadgeVariant(selectedMember.status)}>
              {formatMemberStatus(selectedMember.status)}
            </Badge>
            <Badge variant="neutral">{formatMemberProgram(selectedMember.program)}</Badge>
            <Badge variant="info">{formatMemberPlan(selectedMember.plan)}</Badge>
            <Badge variant="neutral">{formatMemberId(selectedMember.id)}</Badge>
            {getMemberLifecycleTag(selectedMember) ? (
              <Badge variant={getMemberLifecycleTag(selectedMember)!.variant}>
                {getMemberLifecycleTag(selectedMember)!.label}
              </Badge>
            ) : null}
          </div>

          <div className="grid gap-3 rounded-2xl border border-[var(--border)] bg-white/[0.02] p-4 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Member ID</p>
              <p className="mt-2 text-sm font-medium">{formatMemberId(selectedMember.id)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Phone</p>
              <p className="mt-2 text-sm font-medium">{selectedMember.phone}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Billing</p>
              <p className="mt-2 text-sm font-medium">{selectedMember.price.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label htmlFor="program" className="text-sm font-medium">Program</label>
              <Select id="program" {...register('program')}>
                {programOptions.map((program) => (
                  <option key={program} value={program} className="bg-[var(--panel)] text-[var(--text)]">
                    {formatMemberProgram(program)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="plan" className="text-sm font-medium">Plan</label>
              <Select id="plan" {...register('plan')}>
                {planOptions.map((plan) => (
                  <option key={plan} value={plan} className="bg-[var(--panel)] text-[var(--text)]">
                    {formatMemberPlan(plan)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="price" className="text-sm font-medium">Price</label>
              <Input id="price" type="number" {...register('price', { valueAsNumber: true })} />
            </div>

            <div className="space-y-2">
              <label htmlFor="joinDate" className="text-sm font-medium">Join Date</label>
              <Input id="joinDate" type="date" {...register('joinDate')} />
            </div>

            <div className="space-y-2">
              <label htmlFor="expiryDate" className="text-sm font-medium">Expiry Date</label>
              <Input id="expiryDate" type="date" {...register('expiryDate')} />
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium">Status</label>
              <Select id="status" {...register('status')}>
                {statusOptions.map((status) => (
                  <option key={status} value={status} className="bg-[var(--panel)] text-[var(--text)]">
                    {formatMemberStatus(status)}
                  </option>
                ))}
              </Select>
            </div>

            <Button type="submit" className="w-full">Save Changes</Button>
          </form>
        </div>
      ) : null}
    </Drawer>
  );
}

export default MemberDetailDrawer;
