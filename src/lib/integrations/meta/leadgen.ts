import 'server-only';

import { isValid, parse, parseISO } from 'date-fns';
import {
  createTrialRecord,
  ensureLeadRecord,
  findTrialRecordByPhoneAndDate,
} from '@/lib/firebase/crm-repository';
import { fetchMetaLeadgenDetails } from '@/lib/integrations/meta/graph-api';
import {
  finalizeIntegrationEvent,
  getLeadFormMapping,
  registerIntegrationEvent,
} from '@/lib/integrations/meta/server-repository';
import type { NormalizedLeadgenEvent } from '@/lib/integrations/meta/types';
import type { LeadSource } from '@/types/lead';
import type { MemberProgram } from '@/types/member';
import type { TrialSource } from '@/types/trial';

interface LeadgenProcessResult {
  createdLeadId: string | null;
  createdTrialId: string | null;
  skippedAsDuplicate: boolean;
}

interface ParsedLeadFormFields {
  name?: string;
  phone?: string;
  email?: string;
  program?: MemberProgram;
  trialDate?: string;
  timeSlot?: string;
  notes?: string;
}

const normalizeText = (value?: string | null) => value?.trim() ?? '';

const normalizeFieldName = (value: string) =>
  value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');

const mapProgramValue = (value?: string | null): MemberProgram | undefined => {
  const normalizedValue = normalizeText(value).toLowerCase();

  if (!normalizedValue) {
    return undefined;
  }

  if (
    normalizedValue.includes('mma') ||
    normalizedValue.includes('mixed_martial') ||
    normalizedValue.includes('mixed martial')
  ) {
    return 'mma';
  }

  if (normalizedValue.includes('calisthenics')) {
    return 'calisthenics';
  }

  if (
    normalizedValue === 'pt' ||
    normalizedValue.includes('personal training') ||
    normalizedValue.includes('personal_training')
  ) {
    return 'pt';
  }

  return undefined;
};

const mapTrialSource = (source: LeadSource): TrialSource => {
  switch (source) {
    case 'instagram':
    case 'facebook':
    case 'website':
    case 'whatsapp':
    case 'walk-in':
      return source;
    default:
      return 'instagram';
  }
};

const resolveIntakeChannel = (source: LeadSource) =>
  source === 'facebook' ? 'facebook-form' : 'instagram-form';

const parseDateValue = (value?: string | null) => {
  const normalizedValue = normalizeText(value);

  if (!normalizedValue) {
    return undefined;
  }

  const isoParsed = parseISO(normalizedValue);
  if (isValid(isoParsed)) {
    return isoParsed;
  }

  const patterns = ['dd/MM/yyyy', 'MM/dd/yyyy', 'dd-MM-yyyy', 'yyyy-MM-dd'];

  for (const pattern of patterns) {
    const parsed = parse(normalizedValue, pattern, new Date());
    if (isValid(parsed)) {
      return parsed;
    }
  }

  return undefined;
};

const toTrialDateTime = (value?: string | null) => {
  const parsed = parseDateValue(value);

  if (!parsed) {
    return undefined;
  }

  parsed.setHours(0, 0, 0, 0);
  return parsed.toISOString();
};

const buildLeadNotes = (
  parsed: ParsedLeadFormFields,
  mapping?: Awaited<ReturnType<typeof getLeadFormMapping>>['data']
) =>
  [
    parsed.email ? `Email: ${parsed.email}` : '',
    parsed.notes ? `Form Note: ${parsed.notes}` : '',
    mapping?.notes ? `Mapping Note: ${mapping.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

function parseLeadFormFields(fieldData: Array<{ name: string; values: string[] }>) {
  const fieldMap = new Map<string, string[]>();

  fieldData.forEach((field) => {
    fieldMap.set(normalizeFieldName(field.name), field.values);
  });

  const getFirstValue = (...keys: string[]) => {
    for (const key of keys) {
      const value = fieldMap.get(key)?.[0];
      if (value?.trim()) {
        return value.trim();
      }
    }

    return undefined;
  };

  return {
    name: getFirstValue('full_name', 'name', 'first_name'),
    phone: getFirstValue(
      'phone_number',
      'phone',
      'mobile_number',
      'mobile',
      'whatsapp_number'
    ),
    email: getFirstValue('email', 'email_address'),
    program: mapProgramValue(
      getFirstValue('program', 'preferred_program', 'fitness_program')
    ),
    trialDate: getFirstValue(
      'trial_date',
      'preferred_trial_date',
      'preferred_date',
      'visit_date'
    ),
    timeSlot: getFirstValue(
      'time_slot',
      'preferred_time_slot',
      'preferred_time',
      'batch_time'
    ),
    notes: getFirstValue('message', 'notes', 'remarks'),
  } satisfies ParsedLeadFormFields;
}

export async function processMetaLeadgenEvent(
  event: NormalizedLeadgenEvent
): Promise<{ data: LeadgenProcessResult; error: Error | null }> {
  const registeredEvent = await registerIntegrationEvent({
    eventType: 'leadgen',
    source: event.sourceHint,
    externalEventId: event.leadgenId,
    payload: event.rawPayload,
  });

  if (registeredEvent.error) {
    return {
      data: {
        createdLeadId: null,
        createdTrialId: null,
        skippedAsDuplicate: false,
      },
      error: registeredEvent.error,
    };
  }

  if (registeredEvent.data.isDuplicate) {
    return {
      data: {
        createdLeadId: null,
        createdTrialId: null,
        skippedAsDuplicate: true,
      },
      error: null,
    };
  }

  const metaLeadResult = await fetchMetaLeadgenDetails(event.leadgenId);

  if (metaLeadResult.error || !metaLeadResult.data) {
    if (registeredEvent.data.eventId) {
      await finalizeIntegrationEvent(
        registeredEvent.data.eventId,
        'failed',
        metaLeadResult.error?.message ?? 'Leadgen details could not be fetched.'
      );
    }

    return {
      data: {
        createdLeadId: null,
        createdTrialId: null,
        skippedAsDuplicate: false,
      },
      error:
        metaLeadResult.error ??
        new Error('Leadgen details could not be fetched from Meta.'),
    };
  }

  const mappingResult = await getLeadFormMapping(
    metaLeadResult.data.formId || event.formId
  );
  const mapping = mappingResult.data;
  const parsedFields = parseLeadFormFields(metaLeadResult.data.fieldData);
  const source = mapping?.source ?? event.sourceHint;
  const name = normalizeText(parsedFields.name);
  const phone = normalizeText(parsedFields.phone);

  if (!name || !phone) {
    if (registeredEvent.data.eventId) {
      await finalizeIntegrationEvent(
        registeredEvent.data.eventId,
        'failed',
        'Lead form submission is missing name or phone.'
      );
    }

    return {
      data: {
        createdLeadId: null,
        createdTrialId: null,
        skippedAsDuplicate: false,
      },
      error: new Error('Lead form submission is missing name or phone.'),
    };
  }

  const trialDate = toTrialDateTime(parsedFields.trialDate);
  const program = parsedFields.program ?? mapping?.defaultProgram ?? undefined;
  const timeSlot =
    normalizeText(parsedFields.timeSlot) ||
    normalizeText(mapping?.defaultTimeSlot);
  const notes = buildLeadNotes(parsedFields, mapping);

  const shouldCreateTrial =
    Boolean(mapping?.autoCreateTrial || mapping?.targetModule === 'trial') &&
    Boolean(program && trialDate);

  const leadResult = await ensureLeadRecord({
    name,
    phone,
    source,
    stage: shouldCreateTrial ? 'visit-booked' : 'new',
    notes,
    captureMode: 'form',
    intakeChannel: resolveIntakeChannel(source),
    externalFormId: metaLeadResult.data.formId || event.formId,
  });

  if (leadResult.error || !leadResult.data) {
    if (registeredEvent.data.eventId) {
      await finalizeIntegrationEvent(
        registeredEvent.data.eventId,
        'failed',
        leadResult.error?.message ?? 'Lead could not be created.'
      );
    }

    return {
      data: {
        createdLeadId: null,
        createdTrialId: null,
        skippedAsDuplicate: false,
      },
      error: leadResult.error ?? new Error('Lead could not be created.'),
    };
  }

  let createdTrialId: string | null = null;

  if (shouldCreateTrial && program && trialDate) {
    const existingTrialResult = await findTrialRecordByPhoneAndDate(
      phone,
      trialDate
    );

    if (existingTrialResult.error) {
      if (registeredEvent.data.eventId) {
        await finalizeIntegrationEvent(
          registeredEvent.data.eventId,
          'failed',
          existingTrialResult.error.message
        );
      }

      return {
        data: {
          createdLeadId: leadResult.data.id,
          createdTrialId: null,
          skippedAsDuplicate: false,
        },
        error: existingTrialResult.error,
      };
    }

    if (!existingTrialResult.data) {
      const newTrialResult = await createTrialRecord({
        leadId: leadResult.data.id,
        name,
        phone,
        program,
        trialDate,
        timeSlot: timeSlot || 'To be assigned',
        assignedCoach: mapping?.defaultAssignedCoach,
        source: mapTrialSource(source),
        status: 'booked',
        notes: notes || undefined,
      });

      if (newTrialResult.error || !newTrialResult.data) {
        if (registeredEvent.data.eventId) {
          await finalizeIntegrationEvent(
            registeredEvent.data.eventId,
            'failed',
            newTrialResult.error?.message ?? 'Trial could not be created.'
          );
        }

        return {
          data: {
            createdLeadId: leadResult.data.id,
            createdTrialId: null,
            skippedAsDuplicate: false,
          },
          error:
            newTrialResult.error ?? new Error('Trial could not be created.'),
        };
      }

      createdTrialId = newTrialResult.data.id;
    } else {
      createdTrialId = existingTrialResult.data.id;
    }
  }

  if (registeredEvent.data.eventId) {
    await finalizeIntegrationEvent(registeredEvent.data.eventId, 'processed');
  }

  return {
    data: {
      createdLeadId: leadResult.data.id,
      createdTrialId,
      skippedAsDuplicate: false,
    },
    error: null,
  };
}
