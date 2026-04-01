"use client";

import { AttendanceSummary } from '@/components/crm/reports/attendance-summary';
import { LeadConversionSummary } from '@/components/crm/reports/lead-conversion-summary';
import { LeadsBySourceChart } from '@/components/crm/reports/leads-by-source-chart';
import { PTTrainerPerformance } from '@/components/crm/reports/pt-trainer-performance';
import { ReportStats } from '@/components/crm/reports/report-stats';
import { ReportsPageHeader } from '@/components/crm/reports/reports-page-header';
import { RevenueByProgramChart } from '@/components/crm/reports/revenue-by-program-chart';
import { useAnalyticsHydration } from '@/features/analytics/use-analytics-hydration';

export default function ReportsPage() {
  useAnalyticsHydration();

  return (
    <section className="space-y-6">
      <ReportsPageHeader />
      <ReportStats />

      <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <RevenueByProgramChart />
        <LeadsBySourceChart />
      </div>

      <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <LeadConversionSummary />
        <AttendanceSummary />
      </div>

      <PTTrainerPerformance />
    </section>
  );
}
