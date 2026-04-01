'use client';

import { LayoutGrid, Table2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLeadStore } from '@/store/use-lead-store';

export function LeadsViewToggle() {
  const view = useLeadStore((state) => state.view);
  const setView = useLeadStore((state) => state.setView);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant={view === 'table' ? 'primary' : 'secondary'}
        size="sm"
        leftIcon={<Table2 className="h-4 w-4" />}
        onClick={() => setView('table')}
      >
        Table
      </Button>

      <Button
        variant={view === 'kanban' ? 'primary' : 'secondary'}
        size="sm"
        leftIcon={<LayoutGrid className="h-4 w-4" />}
        onClick={() => setView('kanban')}
      >
        Kanban
      </Button>
    </div>
  );
}

export default LeadsViewToggle;
