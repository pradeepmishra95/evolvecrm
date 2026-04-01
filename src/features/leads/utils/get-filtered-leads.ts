import type { Lead, LeadSource, LeadStage } from '@/types/lead';

interface Params {
  leads: Lead[];
  search: string;
  stageFilter: 'all' | LeadStage;
  sourceFilter: 'all' | LeadSource;
}

export function getFilteredLeads({
  leads,
  search,
  stageFilter,
  sourceFilter,
}: Params) {
  return leads.filter((lead) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      query.length === 0 ||
      lead.name.toLowerCase().includes(query) ||
      lead.phone.toLowerCase().includes(query) ||
      lead.source.toLowerCase().includes(query) ||
      (lead.assignedTo ?? '').toLowerCase().includes(query) ||
      (lead.notes ?? '').toLowerCase().includes(query);

    const matchesStage = stageFilter === 'all' || lead.stage === stageFilter;
    const matchesSource = sourceFilter === 'all' || lead.source === sourceFilter;

    return matchesSearch && matchesStage && matchesSource;
  });
}
