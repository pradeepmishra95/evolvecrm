import type { MemberProgram } from '@/types/member';
import type { TrialBooking, TrialStatus } from '@/types/trial';

interface GetFilteredTrialsInput {
  trials: TrialBooking[];
  search: string;
  statusFilter: 'all' | TrialStatus;
  programFilter: 'all' | MemberProgram;
  selectedDate: string;
}

export function getFilteredTrials({
  trials,
  search,
  statusFilter,
  programFilter,
  selectedDate,
}: GetFilteredTrialsInput) {
  const query = search.trim().toLowerCase();

  return trials.filter((trial) => {
    const matchesSearch =
      query.length === 0 ||
      trial.name.toLowerCase().includes(query) ||
      trial.phone.includes(query) ||
      trial.assignedCoach.toLowerCase().includes(query) ||
      trial.source.toLowerCase().includes(query) ||
      trial.program.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === 'all' || trial.status === statusFilter;
    const matchesProgram =
      programFilter === 'all' || trial.program === programFilter;
    const matchesDate =
      selectedDate.length === 0 || trial.trialDate === selectedDate;

    return matchesSearch && matchesStatus && matchesProgram && matchesDate;
  });
}
