"use client";

import * as React from 'react';
import { Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { useSettingsStore } from '@/store/use-settings-store';
import type { GymProfileSetting } from '@/types/settings';

export default function GymProfileSettings() {
  const gymProfile = useSettingsStore((s) => s.gymProfile);
  const updateGymProfile = useSettingsStore((s) => s.updateGymProfile);

  const { register, handleSubmit, reset } = useForm<GymProfileSetting>({
    defaultValues: gymProfile,
  });

  React.useEffect(() => {
    reset(gymProfile);
  }, [gymProfile, reset]);

  function onSubmit(values: GymProfileSetting) {
    updateGymProfile(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Name</Label>
          <Input {...register('gymName')} />
        </div>
        <div>
          <Label>Brand</Label>
          <Input {...register('brandName')} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Phone</Label>
          <Input {...register('phone')} />
        </div>
        <div>
          <Label>Email</Label>
          <Input {...register('email')} />
        </div>
      </div>

      <div>
        <Label>Address</Label>
        <Input {...register('address')} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Currency</Label>
          <Input {...register('currency')} />
        </div>
        <div>
          <Label>Timezone</Label>
          <Input {...register('timezone')} />
        </div>
      </div>

      <div className="pt-4">
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
