'use client';

import * as React from 'react';
import { CheckSquare } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAttendanceStore } from '@/store/use-attendance-store';
import { useMemberStore } from '@/store/use-member-store';

const markAttendanceSchema = z.object({
  memberId: z.string().min(1, 'Member is required'),
  date: z.string().min(1, 'Date is required'),
  status: z.enum(['present', 'absent']),
});

type MarkAttendanceFormValues = z.infer<typeof markAttendanceSchema>;

export function MarkAttendanceDialog() {
  const [open, setOpen] = React.useState(false);
  const members = useMemberStore((state) => state.members);
  const markAttendanceAsync = useAttendanceStore((state) => state.markAttendanceAsync);
  const selectedDate = useAttendanceStore((state) => state.selectedDate);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MarkAttendanceFormValues>({
    resolver: zodResolver(markAttendanceSchema),
    defaultValues: {
      memberId: '',
      date: selectedDate || '2026-03-27',
      status: 'present',
    },
  });

  React.useEffect(() => {
    reset({
      memberId: '',
      date: selectedDate || '2026-03-27',
      status: 'present',
    });
  }, [selectedDate, reset]);

  const onSubmit = async (values: MarkAttendanceFormValues) => {
    await markAttendanceAsync({
      memberId: values.memberId,
      date: values.date,
      status: values.status,
    });

    reset({
      memberId: '',
      date: selectedDate || '2026-03-27',
      status: 'present',
    });
    setOpen(false);
  };

  return (
    <>
      <Button leftIcon={<CheckSquare className="h-4 w-4" />} onClick={() => setOpen(true)}>
        Mark Attendance
      </Button>

      <Dialog open={open} onOpenChange={setOpen} title="Mark Attendance">
        {open ? (
          <div className="mt-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="space-y-2">
              <label htmlFor="memberId" className="text-sm font-medium">
                Member
              </label>
              <Select id="memberId" {...register('memberId')}>
                <option value="" className="bg-[var(--panel)] text-[var(--text)]">
                  Select member
                </option>
                {members.map((member) => (
                  <option
                    key={member.id}
                    value={member.id}
                    className="bg-[var(--panel)] text-[var(--text)]"
                  >
                    {member.name} - {member.phone}
                  </option>
                ))}
              </Select>
              {errors.memberId ? (
                <p className="text-xs text-[var(--danger)]">{errors.memberId.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="date" className="text-sm font-medium">
                Date
              </label>
              <Input id="date" type="date" {...register('date')} />
              {errors.date ? (
                <p className="text-xs text-[var(--danger)]">{errors.date.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label htmlFor="status" className="text-sm font-medium">
                Status
              </label>
              <Select id="status" {...register('status')}>
                <option value="present" className="bg-[var(--panel)] text-[var(--text)]">
                  Present
                </option>
                <option value="absent" className="bg-[var(--panel)] text-[var(--text)]">
                  Absent
                </option>
              </Select>
            </div>

              <div className="flex justify-end gap-2">
                <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  Save Attendance
                </Button>
              </div>
            </form>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
