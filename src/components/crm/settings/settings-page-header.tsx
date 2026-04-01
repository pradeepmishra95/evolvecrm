"use client";

import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface SettingsPageHeaderProps {
  openCreate?: () => void;
}

export default function SettingsPageHeader({ openCreate }: SettingsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Configure gym profile, staff, and plans.</p>
      </div>

      {openCreate ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button size="sm" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Add New
          </Button>
        </div>
      ) : null}
    </div>
  );
}
