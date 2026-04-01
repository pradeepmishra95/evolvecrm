'use client';

import { LayoutGrid, Table2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePTClientStore } from '@/store/use-pt-client-store';

export function PTClientsViewToggle() {
  const view = usePTClientStore((state) => state.view);
  const setView = usePTClientStore((state) => state.setView);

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
        variant={view === 'cards' ? 'primary' : 'secondary'}
        size="sm"
        leftIcon={<LayoutGrid className="h-4 w-4" />}
        onClick={() => setView('cards')}
      >
        Cards
      </Button>
    </div>
  );
}

export default PTClientsViewToggle;
