import type { Lead, LeadSource, LeadStage } from '@/types/lead';

export function getLeadStageBadgeVariant(stage: LeadStage) {
  switch (stage) {
    case 'enrolled':
    case 'converted':
      return 'success';
    case 'lost':
      return 'danger';
    case 'follow-up-1':
    case 'follow-up-2':
    case 'follow-up-3':
      return 'warning';
    case 'contacted':
    case 'visit-booked':
    case 'trial-done':
      return 'info';
    case 'negotiation':
      return 'warning';
    default:
      return 'neutral';
  }
}

export function formatLeadStage(stage: LeadStage) {
  if (stage === 'follow-up-1') return 'Follow-up 1';
  if (stage === 'follow-up-2') return 'Follow-up 2';
  if (stage === 'follow-up-3') return 'Follow-up 3';
  if (stage === 'trial-done') return 'Trial Done';
  if (stage === 'enrolled') return 'Enrolled';
  if (stage === 'visit-booked') return 'Visit Booked';
  return stage
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatLeadSource(source: LeadSource) {
  if (source === 'walk-in') return 'Walk-in';
  return source.charAt(0).toUpperCase() + source.slice(1);
}

export function getLeadScore(lead: Lead) {
  const stageScore: Record<LeadStage, number> = {
    new: 24,
    'follow-up-1': 36,
    'follow-up-2': 48,
    'follow-up-3': 60,
    contacted: 42,
    'visit-booked': 68,
    'trial-done': 82,
    negotiation: 74,
    enrolled: 100,
    converted: 100,
    lost: 12,
  };

  const sourceBonus: Partial<Record<LeadSource, number>> = {
    website: 8,
    whatsapp: 6,
    instagram: 4,
    facebook: 3,
    'walk-in': 12,
  };

  const bonus = sourceBonus[lead.source] ?? 0;
  return Math.max(0, Math.min(100, stageScore[lead.stage] + bonus));
}

export function getLeadTemperature(lead: Lead) {
  const score = getLeadScore(lead);

  if (score >= 80) return 'Hot';
  if (score >= 55) return 'Warm';
  return 'Cool';
}

export function getLeadTemperatureBadgeVariant(lead: Lead) {
  const temperature = getLeadTemperature(lead);

  if (temperature === 'Hot') return 'danger';
  if (temperature === 'Warm') return 'warning';
  return 'info';
}

export function getLeadNextActionLabel(stage: LeadStage) {
  switch (stage) {
    case 'new':
      return 'Make first contact';
    case 'follow-up-1':
      return 'Capture first response';
    case 'follow-up-2':
      return 'Handle objections';
    case 'follow-up-3':
      return 'Push for trial or close';
    case 'contacted':
      return 'Schedule trial';
    case 'visit-booked':
      return 'Confirm visit';
    case 'trial-done':
      return 'Convert to member';
    case 'enrolled':
      return 'Welcome and onboard';
    case 'negotiation':
      return 'Share best offer';
    case 'converted':
      return 'Onboard member';
    case 'lost':
      return 'Re-engage later';
    default:
      return 'Follow up';
  }
}

export function getLeadStageProgress(stage: LeadStage) {
  const progressMap: Record<LeadStage, number> = {
    new: 12,
    'follow-up-1': 28,
    'follow-up-2': 44,
    'follow-up-3': 60,
    contacted: 28,
    'visit-booked': 52,
    'trial-done': 76,
    negotiation: 88,
    enrolled: 100,
    converted: 100,
    lost: 18,
  };

  return progressMap[stage];
}
