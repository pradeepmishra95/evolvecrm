import SettingsPageHeader from '@/components/crm/settings/settings-page-header';
import GymProfileSettings from '@/components/crm/settings/gym-profile-settings';
import StaffSettings from '@/components/crm/settings/staff-settings';

export default function SettingsPage() {
  return (
    <section className="space-y-6">
      <SettingsPageHeader />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 [&>*]:min-w-0">
        <div className="xl:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-[var(--shadow-soft)]">
          <GymProfileSettings />
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 shadow-[var(--shadow-soft)]">
          <StaffSettings />
        </div>
      </div>
    </section>
  );
}
