import type { AttendanceRecord } from '@/types/attendance';
import type { Lead } from '@/types/lead';
import type { Member } from '@/types/member';
import type { PTClient } from '@/types/pt-client';

export interface RevenueByProgramItem {
  name: string;
  revenue: number;
}

export interface LeadsBySourceItem {
  name: string;
  value: number;
}

export interface LeadsByStageItem {
  name: string;
  value: number;
}

export interface AttendanceOverview {
  present: number;
  absent: number;
  total: number;
  rate: number;
}

export interface PTTrainerPerformanceItem {
  trainerName: string;
  activeClients: number;
  sessionsLeft: number;
  sessionsConsumed: number;
}

export function getRevenueSummary(members: Member[]) {
  const totalRevenue = members.reduce((sum, member) => sum + member.price, 0);
  const activeRevenue = members
    .filter((member) => member.status === 'active')
    .reduce((sum, member) => sum + member.price, 0);

  return {
    totalRevenue,
    activeRevenue,
    totalMembers: members.length,
    activeMembers: members.filter((member) => member.status === 'active').length,
  };
}

export function getRevenueByProgram(members: Member[]): RevenueByProgramItem[] {
  const grouped = members.reduce<Record<string, number>>((acc, member) => {
    acc[member.program] = (acc[member.program] ?? 0) + member.price;
    return acc;
  }, {});

  return Object.entries(grouped).map(([name, revenue]) => ({
    name: name.toUpperCase(),
    revenue,
  }));
}

export function getLeadsBySource(leads: Lead[]): LeadsBySourceItem[] {
  const grouped = leads.reduce<Record<string, number>>((acc, lead) => {
    acc[lead.source] = (acc[lead.source] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(grouped).map(([name, value]) => ({
    name,
    value,
  }));
}

export function getLeadsByStage(leads: Lead[]): LeadsByStageItem[] {
  const grouped = leads.reduce<Record<string, number>>((acc, lead) => {
    acc[lead.stage] = (acc[lead.stage] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(grouped).map(([name, value]) => ({
    name,
    value,
  }));
}

export function getLeadConversionMetrics(leads: Lead[]) {
  const totalLeads = leads.length;
  const convertedLeads = leads.filter((lead) => lead.stage === 'converted').length;
  const lostLeads = leads.filter((lead) => lead.stage === 'lost').length;
  const activePipeline = totalLeads - convertedLeads - lostLeads;

  const conversionRate =
    totalLeads === 0 ? 0 : Math.round((convertedLeads / totalLeads) * 100);

  return {
    totalLeads,
    convertedLeads,
    lostLeads,
    activePipeline,
    conversionRate,
  };
}

export function getAttendanceOverview(attendance: AttendanceRecord[]): AttendanceOverview {
  const present = attendance.filter((record) => record.status === 'present').length;
  const absent = attendance.filter((record) => record.status === 'absent').length;
  const total = attendance.length;

  return {
    present,
    absent,
    total,
    rate: total === 0 ? 0 : Math.round((present / total) * 100),
  };
}

export function getPTTrainerPerformance(
  clients: PTClient[]
): PTTrainerPerformanceItem[] {
  const grouped = clients.reduce<
    Record<
      string,
      {
        trainerName: string;
        activeClients: number;
        sessionsLeft: number;
        sessionsConsumed: number;
      }
    >
  >((acc, client) => {
    if (!acc[client.trainerName]) {
      acc[client.trainerName] = {
        trainerName: client.trainerName,
        activeClients: 0,
        sessionsLeft: 0,
        sessionsConsumed: 0,
      };
    }

    acc[client.trainerName].activeClients += client.status === 'active' ? 1 : 0;
    acc[client.trainerName].sessionsLeft += client.sessionsLeft;
    acc[client.trainerName].sessionsConsumed +=
      client.sessionsTotal - client.sessionsLeft;

    return acc;
  }, {});

  return Object.values(grouped);
}
