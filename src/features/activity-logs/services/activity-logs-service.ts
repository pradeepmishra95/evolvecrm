import { getFirebaseBrowserClient } from '@/lib/firebase/client';
import type { TableInsert, TableRow } from '@/types/db';
import type {
  ActivityLogEntry,
  ActivityModule,
  ActivitySeverity,
} from '@/types/activity-log';

export interface CreateActivityLogInput {
  actor?: string;
  action: string;
  module: ActivityModule;
  description?: string;
  timestamp?: string;
  severity?: ActivitySeverity;
}

type ActivityLogRow = TableRow<'activity_logs'>;
type ActivityLogInsert = TableInsert<'activity_logs'>;

interface ActivityLogServiceResult<TData> {
  data: TData;
  error: Error | null;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const looksLikeUuid = (value?: string | null) =>
  Boolean(value && UUID_PATTERN.test(value));

const normalizeOptionalValue = (value?: string | null) => {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : undefined;
};

const inferSeverityFromAction = (
  action: string,
  fallback?: ActivitySeverity
): ActivitySeverity => {
  if (fallback) {
    return fallback;
  }

  const normalizedAction = action.trim().toLowerCase();

  if (
    normalizedAction.includes('missed') ||
    normalizedAction.includes('failed') ||
    normalizedAction.includes('breached') ||
    normalizedAction.includes('error')
  ) {
    return 'danger';
  }

  if (
    normalizedAction.includes('due') ||
    normalizedAction.includes('queued') ||
    normalizedAction.includes('pending') ||
    normalizedAction.includes('callback')
  ) {
    return 'warning';
  }

  if (
    normalizedAction.includes('created') ||
    normalizedAction.includes('received') ||
    normalizedAction.includes('converted') ||
    normalizedAction.includes('renewed') ||
    normalizedAction.includes('completed') ||
    normalizedAction.includes('triggered')
  ) {
    return 'success';
  }

  return 'info';
};

const mapUiModuleToDbModule = (value: ActivityModule): ActivityLogRow['module'] =>
  value === 'pt' ? 'pt-clients' : value;

const mapDbModuleToUiModule = (
  value: ActivityLogRow['module'],
  fallback?: ActivityModule
): ActivityModule => {
  if (value === 'pt-clients') {
    return 'pt';
  }

  switch (value) {
    case 'dashboard':
    case 'leads':
    case 'members':
    case 'trials':
    case 'payments':
    case 'renewals':
    case 'batches':
    case 'staff':
    case 'attendance':
    case 'reports':
    case 'system':
      return value;
    default:
      return fallback ?? 'system';
  }
};

const buildFallbackDescription = (action: string, module: ActivityModule) =>
  `${action} recorded in ${module === 'pt' ? 'PT' : module.replace('-', ' ')} activity logs.`;

const normalizeActivityLogRow = (
  row: ActivityLogRow,
  fallback?: Partial<ActivityLogEntry>
): ActivityLogEntry => {
  const actorValue = normalizeOptionalValue(row.actor);
  const resolvedModule = mapDbModuleToUiModule(row.module, fallback?.module);

  return {
    id: row.id,
    actor:
      fallback?.actor ??
      (actorValue && !looksLikeUuid(actorValue) ? actorValue : 'System'),
    action: row.action,
    module: resolvedModule,
    description:
      fallback?.description ?? buildFallbackDescription(row.action, resolvedModule),
    timestamp: row.created_at ?? fallback?.timestamp ?? new Date().toISOString(),
    severity: inferSeverityFromAction(row.action, fallback?.severity),
  };
};

const buildCreateActivityLogPayload = (
  input: CreateActivityLogInput
): ActivityLogInsert => ({
  actor: looksLikeUuid(input.actor) ? input.actor : null,
  action: input.action.trim(),
  module: mapUiModuleToDbModule(input.module),
  ...(input.timestamp ? { created_at: input.timestamp } : {}),
});

export const activityLogsService = {
  create(input: CreateActivityLogInput): ActivityLogEntry {
    return {
      id: `log_${crypto.randomUUID()}`,
      actor: normalizeOptionalValue(input.actor) ?? 'System',
      action: input.action.trim(),
      module: input.module,
      description:
        normalizeOptionalValue(input.description) ??
        buildFallbackDescription(input.action, input.module),
      timestamp: input.timestamp ?? new Date().toISOString(),
      severity: inferSeverityFromAction(input.action, input.severity),
    };
  },

  async getAllActivityLogs(
    fallbackActivityLogs: ActivityLogEntry[] = []
  ): Promise<ActivityLogServiceResult<ActivityLogEntry[]>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: [],
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return {
        data: [],
        error: new Error(error.message),
      };
    }

    return {
      data: (((data ?? []) as unknown) as ActivityLogRow[]).map((row) => {
        const fallbackActivityLog = fallbackActivityLogs.find(
          (entry) =>
            entry.id === row.id ||
            (entry.action === row.action && entry.timestamp === row.created_at)
        );

        return normalizeActivityLogRow(row, fallbackActivityLog);
      }),
      error: null,
    };
  },

  async createActivityLog(
    input: CreateActivityLogInput,
    fallbackActivityLog?: ActivityLogEntry
  ): Promise<ActivityLogServiceResult<ActivityLogEntry | null>> {
    const client = getFirebaseBrowserClient();

    if (!client) {
      return {
        data: fallbackActivityLog ?? null,
        error: new Error('Firebase browser client is not configured.'),
      };
    }

    const { data, error } = await client
      .from('activity_logs')
      .insert(buildCreateActivityLogPayload(input) as never)
      .select('*')
      .single();

    if (error) {
      return {
        data: fallbackActivityLog ?? null,
        error: new Error(error.message),
      };
    }

    return {
      data: data
        ? normalizeActivityLogRow(
            (data as unknown) as ActivityLogRow,
            fallbackActivityLog
          )
        : fallbackActivityLog ?? null,
      error: null,
    };
  },
};
