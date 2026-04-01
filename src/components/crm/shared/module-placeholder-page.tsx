import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface ModulePlaceholderPageProps {
  title: string;
  subtitle: string;
}

export function ModulePlaceholderPage({
  title,
  subtitle,
}: ModulePlaceholderPageProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p>
        </div>

        <Badge variant="neutral" className="w-fit">
          Phase 1 Shell
        </Badge>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-[var(--border)] bg-[rgba(212,175,55,0.05)] pb-5">
          <CardTitle>{title} Module</CardTitle>
          <CardDescription>
            Route parity is ready. Module-specific UI will land in the next
            phase.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 p-6">
          <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">
            The {title.toLowerCase()} module UI will be implemented in the next
            phase. This placeholder preserves shell parity with the GymCRM
            design without introducing backend integrations or workflow logic
            yet.
          </p>

          <div className="rounded-xl border border-dashed border-[var(--border)] bg-white/[0.02] p-5">
            <p className="text-sm font-medium text-[var(--text)]">
              Next phase focus
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Tables, filters, forms, and actions for {title.toLowerCase()} will
              be added here once the module implementation begins.
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default ModulePlaceholderPage;
