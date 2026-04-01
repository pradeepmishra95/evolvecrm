import { AutoReplyFilters } from '@/components/crm/auto-reply/auto-reply-filters';
import { AutoReplyPageHeader } from '@/components/crm/auto-reply/auto-reply-page-header';
import { AutoReplyRules } from '@/components/crm/auto-reply/auto-reply-rules';
import { AutoReplyStats } from '@/components/crm/auto-reply/auto-reply-stats';

export default function AutoReplyPage() {
  return (
    <section className="space-y-6">
      <AutoReplyPageHeader />
      <AutoReplyStats />
      <AutoReplyFilters />
      <AutoReplyRules />
    </section>
  );
}
