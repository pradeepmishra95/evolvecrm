"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getNavSectionsForRole, type UserRole } from '@/config/nav';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

const currentRole: UserRole = 'admin';

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const sections = getNavSectionsForRole(currentRole);

  return (
    <aside className="border-r border-[var(--border)] bg-[var(--panel-2)] p-4 lg:h-screen lg:overflow-y-auto lg:p-6">
      <div className="mb-8">
        <h1 className="text-xl font-bold tracking-wide text-[var(--primary)]">
          Gym CRM
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Evolve MMA &amp; Calisthenics
        </p>
      </div>

      <nav className="space-y-6">
        {sections.map((section) => (
          <div key={section.id} className="space-y-2">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              {section.label}
            </p>

            <div className="space-y-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-medium transition-all',
                      active
                        ? 'border-[var(--primary)] bg-[rgba(212,175,55,0.12)] text-[var(--primary)]'
                        : 'border-transparent text-[var(--text)] hover:border-[var(--border)] hover:bg-white/5'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <Badge variant="neutral" className="px-2 py-0.5 text-[10px]">
                        {item.badge}
                      </Badge>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
