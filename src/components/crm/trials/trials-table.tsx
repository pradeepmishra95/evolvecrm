'use client';

import DataTableCard from '@/components/crm/shared/data-table-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getFilteredTrials } from '@/features/trials/utils/get-filtered-trials';
import { formatDateLabel } from '@/lib/date';
import {
  formatTrialSource,
  formatTrialStatus,
  getNextTrialStatus,
  getTrialStatusBadgeVariant,
} from '@/lib/trial';
import { formatMemberProgram } from '@/lib/member';
import { formatOptionalValue, formatTitleLabel } from '@/lib/utils';
import { useTrialStore } from '@/store/use-trial-store';
import { trialStatuses } from '@/types/trial';
import type { TrialStatus } from '@/types/trial';

function getAdvanceLabel(status: TrialStatus) {
  const nextStatus = getNextTrialStatus(status);

  switch (nextStatus) {
    case 'confirmed':
      return 'Confirm';
    case 'attended':
      return 'Mark Attended';
    case 'converted':
      return 'Convert';
    default:
      return 'Closed';
  }
}

export function TrialsTable() {
  const {
    trials,
    search,
    statusFilter,
    programFilter,
    selectedDate,
    updateTrialAsync,
    advanceTrialStatus,
  } = useTrialStore();

  const filteredTrials = getFilteredTrials({
    trials,
    search,
    statusFilter,
    programFilter,
    selectedDate,
  });

  return (
    <DataTableCard>
      <Table className="min-w-[1560px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">No.</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Gender</TableHead>
            <TableHead>Training Type</TableHead>
            <TableHead>Experience</TableHead>
            <TableHead>Program</TableHead>
            <TableHead>Trial Date</TableHead>
            <TableHead>Time Slot</TableHead>
            <TableHead>Assigned Coach</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {filteredTrials.length === 0 ? (
            <TableRow>
              <TableCell colSpan={14} className="py-12 text-center text-[var(--muted)]">
                No trial bookings found.
              </TableCell>
            </TableRow>
          ) : (
            filteredTrials.map((trial, index) => {
              const nextStatus = getNextTrialStatus(trial.status);

              return (
                <TableRow key={trial.id}>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium">{trial.name}</TableCell>
                  <TableCell>{trial.phone}</TableCell>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {formatOptionalValue(trial.age)}
                  </TableCell>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {formatTitleLabel(trial.gender)}
                  </TableCell>
                  <TableCell className="min-w-[140px] text-sm text-[var(--muted)]">
                    {formatTitleLabel(trial.trainingType)}
                  </TableCell>
                  <TableCell className="text-sm text-[var(--muted)]">
                    {formatTitleLabel(trial.experience)}
                  </TableCell>
                  <TableCell>{formatMemberProgram(trial.program)}</TableCell>
                  <TableCell>{formatDateLabel(trial.trialDate)}</TableCell>
                  <TableCell>{trial.timeSlot}</TableCell>
                  <TableCell>{trial.assignedCoach}</TableCell>
                  <TableCell className="min-w-[180px]">
                    <div className="space-y-2">
                      <Badge variant={getTrialStatusBadgeVariant(trial.status)}>
                        {formatTrialStatus(trial.status)}
                      </Badge>

                      <Select
                        value={trial.status}
                        onChange={(event) =>
                          void updateTrialAsync({
                            id: trial.id,
                            status: event.target.value as TrialStatus,
                          })
                        }
                      >
                        {trialStatuses.map((status) => (
                          <option
                            key={status}
                            value={status}
                            className="bg-[var(--panel)] text-[var(--text)]"
                          >
                            {formatTrialStatus(status)}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </TableCell>
                  <TableCell>{formatTrialSource(trial.source)}</TableCell>
                  <TableCell className="min-w-[160px]">
                    <Button
                      size="sm"
                      variant={nextStatus ? 'secondary' : 'ghost'}
                      disabled={!nextStatus}
                      onClick={() => void advanceTrialStatus(trial.id)}
                    >
                      {getAdvanceLabel(trial.status)}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </DataTableCard>
  );
}

export default TrialsTable;
