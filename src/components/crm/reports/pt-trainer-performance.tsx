'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { analyticsService } from '@/features/analytics/services/analytics-service';
import { usePTClientStore } from '@/store/use-pt-client-store';

export function PTTrainerPerformance() {
  const clients = usePTClientStore((state) => state.clients);
  const hasFetched = usePTClientStore((state) => state.hasFetched);
  const dataSource = usePTClientStore((state) => state.dataSource);
  const data = analyticsService.getPTTrainerPerformance({
    ptClients: clients,
    ptClientsMeta: { hasFetched, dataSource },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trainer Performance</CardTitle>
        <CardDescription>PT load and session usage by trainer.</CardDescription>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Trainer</TableHead>
              <TableHead>Active Clients</TableHead>
              <TableHead>Sessions Left</TableHead>
              <TableHead>Sessions Consumed</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[var(--muted)]">
                  No trainer data available.
                </TableCell>
              </TableRow>
            ) : (
              data.map((item) => (
                <TableRow key={item.trainerName}>
                  <TableCell className="font-medium">{item.trainerName}</TableCell>
                  <TableCell>{item.activeClients}</TableCell>
                  <TableCell>{item.sessionsLeft}</TableCell>
                  <TableCell>{item.sessionsConsumed}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
