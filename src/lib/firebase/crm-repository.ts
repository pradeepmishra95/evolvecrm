import 'server-only';

import type { QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { getFirebaseServerClient } from '@/lib/firebase/server';
import type { CallLog, CallStatus } from '@/types/call-log';
import {
  leadSources,
  leadStages,
  type Lead,
  type LeadSource,
  type LeadStage,
} from '@/types/lead';
import type { LeadCaptureMode, LeadIntakeChannelId } from '@/types/lead-intake';
import type {
  Member,
  MemberPlan,
  MemberProgram,
  MemberStatus,
} from '@/types/member';
import {
  trialSources,
  trialStatuses,
  type TrialBooking,
  type TrialSource,
  type TrialStatus,
} from '@/types/trial';

interface RepositoryResult<TData> {
  data: TData;
  error: Error | null;
}

interface CreateLeadRecordInput {
  name: string;
  phone: string;
  source: LeadSource;
  stage?: LeadStage;
  programInterestedIn?: string;
  followUp1?: string;
  followUp2?: string;
  followUp3?: string;
  assignedTo?: string;
  followUpDate?: string;
  notes?: string;
  captureMode?: LeadCaptureMode;
  intakeChannel?: LeadIntakeChannelId;
  externalFormId?: string;
}

interface UpdateLeadRecordInput {
  id: string;
  stage?: LeadStage;
  programInterestedIn?: string;
  followUp1?: string;
  followUp2?: string;
  followUp3?: string;
  assignedTo?: string;
  followUpDate?: string;
  notes?: string;
  captureMode?: LeadCaptureMode;
  intakeChannel?: LeadIntakeChannelId;
  externalFormId?: string;
}

interface UpdateTrialRecordInput {
  id: string;
  program?: TrialBooking['program'];
  trialDate?: string;
  timeSlot?: string;
  assignedCoach?: string;
  status?: TrialStatus;
  source?: TrialSource;
  notes?: string;
}

interface CreateTrialRecordInput {
  leadId?: string;
  name: string;
  phone: string;
  program: TrialBooking['program'];
  trialDate: string;
  timeSlot: string;
  assignedCoach?: string;
  status?: TrialStatus;
  source: TrialSource;
  notes?: string;
}

interface CreateMemberRecordInput {
  name: string;
  phone: string;
  program: MemberProgram;
  plan: MemberPlan;
  price: number;
  joinDate: string;
  expiryDate: string;
  status?: MemberStatus;
}

interface UpdateMemberRecordInput {
  id: string;
  program?: MemberProgram;
  plan?: MemberPlan;
  price?: number;
  joinDate?: string;
  expiryDate?: string;
  status?: MemberStatus;
}

interface CreateCallLogRecordInput {
  contactName: string;
  phone: string;
  direction: CallLog['direction'];
  status: CallLog['status'];
  durationSeconds: number;
  assignedStaff: string;
  timestamp: string;
  source?: CallLog['source'];
  notes?: string;
}

interface KioskEnquiryRecord {
  name?: string;
  phone?: string;
  age?: number;
  gender?: string;
  primaryGoal?: string;
  message?: string;
  experience?: string;
  injury?: boolean;
  injuryDetails?: string;
  exerciseType?: string;
  program?: string;
  days?: string;
  duration?: string;
  batchType?: string;
  batchTime?: string;
  price?: number;
  source?: string;
  status?: string;
  assignedTo?: string;
  followUpDate?: string;
  captureMode?: LeadCaptureMode;
  intakeChannel?: LeadIntakeChannelId;
  externalFormId?: string;
  createdAt?: Date | string | { toDate?: () => Date; _seconds?: number };
  updatedAt?: Date | string | { toDate?: () => Date; _seconds?: number };
}

interface UserCrmRecord {
  name?: string;
  phone?: string;
  age?: number;
  gender?: string;
  purpose?: string;
  status?: string;
  membershipStatus?: string;
  source?: string;
  enquirySource?: string;
  enquiryStatus?: string;
  trialStatus?: string;
  primaryGoal?: string;
  enquiryMessage?: string;
  trialNotes?: string;
  notes?: string;
  experience?: string;
  injury?: boolean;
  injuryDetails?: string;
  exerciseType?: string;
  program?: string;
  days?: string;
  duration?: string;
  batchType?: string;
  batchTime?: string;
  timeSlot?: string;
  price?: number;
  paymentStatus?: string;
  assignedCoach?: string;
  coach?: string;
  followUpDate?: string;
  captureMode?: LeadCaptureMode;
  intakeChannel?: LeadIntakeChannelId;
  externalFormId?: string;
  enquiryCreatedAt?: Date | string | { toDate?: () => Date; _seconds?: number };
  createdAt?: Date | string | { toDate?: () => Date; _seconds?: number };
  updatedAt?: Date | string | { toDate?: () => Date; _seconds?: number };
  trialDate?: Date | string | { toDate?: () => Date; _seconds?: number };
  joinDate?: Date | string | { toDate?: () => Date; _seconds?: number };
  memberSince?: Date | string | { toDate?: () => Date; _seconds?: number };
  expiryDate?: Date | string | { toDate?: () => Date; _seconds?: number };
}

const collections = {
  callLogs: 'call_logs',
  enquiries: 'enquiries',
  leads: 'leads',
  members: 'members',
  trials: 'trials',
  users: 'users',
} as const;

const toError = (message: string) => new Error(message);

const normalizeString = (value?: string | null) => value?.trim() ?? '';

const normalizePhone = (value?: string | null) => value?.trim() ?? '';

const sortByDateDescending = <TItem>(
  items: TItem[],
  getValue: (item: TItem) => string | undefined
) =>
  [...items].sort((left, right) =>
    (getValue(right) ?? '').localeCompare(getValue(left) ?? '')
  );

const createRecordId = (prefix: string) => `${prefix}_${crypto.randomUUID()}`;

const enquiryLeadIdPrefix = 'enquiry_';
const userLeadIdPrefix = 'user_lead_';
const userMemberIdPrefix = 'user_member_';
const userTrialIdPrefix = 'user_trial_';

const isEnquiryLeadId = (value: string) => value.startsWith(enquiryLeadIdPrefix);
const isUserLeadId = (value: string) => value.startsWith(userLeadIdPrefix);
const isUserMemberId = (value: string) => value.startsWith(userMemberIdPrefix);
const isUserTrialId = (value: string) => value.startsWith(userTrialIdPrefix);

const toEnquiryLeadId = (docId: string) => `${enquiryLeadIdPrefix}${docId}`;
const toUserLeadId = (docId: string) => `${userLeadIdPrefix}${docId}`;
const toUserMemberId = (docId: string) => `${userMemberIdPrefix}${docId}`;
const toUserTrialId = (docId: string) => `${userTrialIdPrefix}${docId}`;

const fromEnquiryLeadId = (leadId: string) =>
  leadId.slice(enquiryLeadIdPrefix.length);
const fromUserLeadId = (leadId: string) => leadId.slice(userLeadIdPrefix.length);
const fromUserMemberId = (memberId: string) =>
  memberId.slice(userMemberIdPrefix.length);
const fromUserTrialId = (trialId: string) =>
  trialId.slice(userTrialIdPrefix.length);

const toIsoDateString = (
  value?: Date | string | { toDate?: () => Date; _seconds?: number }
) => {
  if (!value) {
    return undefined;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }

  if (typeof value._seconds === 'number') {
    return new Date(value._seconds * 1000).toISOString();
  }

  return undefined;
};

const toDateOnlyString = (
  value?: Date | string | { toDate?: () => Date; _seconds?: number }
) => {
  const isoValue = toIsoDateString(value);
  return isoValue ? isoValue.slice(0, 10) : undefined;
};

const parseDateOnly = (value?: string) => {
  const normalizedValue = normalizeString(value);

  if (!normalizedValue) {
    return null;
  }

  const dateValue = new Date(
    normalizedValue.length === 10
      ? `${normalizedValue}T00:00:00.000Z`
      : normalizedValue
  );

  return Number.isNaN(dateValue.getTime()) ? null : dateValue;
};

const addDaysToDateString = (value: string, days: number) => {
  const dateValue = parseDateOnly(value);

  if (!dateValue) {
    return undefined;
  }

  dateValue.setUTCDate(dateValue.getUTCDate() + days);
  return dateValue.toISOString().slice(0, 10);
};

const addMonthsToDateString = (value: string, months: number) => {
  const dateValue = parseDateOnly(value);

  if (!dateValue) {
    return undefined;
  }

  dateValue.setUTCMonth(dateValue.getUTCMonth() + months);
  return dateValue.toISOString().slice(0, 10);
};

const resolveLeadSource = (value?: string): LeadSource => {
  const normalizedValue = normalizeString(value).toLowerCase();

  if (leadSources.includes(normalizedValue as LeadSource)) {
    return normalizedValue as LeadSource;
  }

  if (normalizedValue === 'kiosk') {
    return 'walk-in';
  }

  return 'website';
};

const resolveTrialSource = (value?: string): TrialSource => {
  const normalizedValue = normalizeString(value).toLowerCase();

  if (trialSources.includes(normalizedValue as TrialSource)) {
    return normalizedValue as TrialSource;
  }

  if (normalizedValue === 'kiosk') {
    return 'walk-in';
  }

  return 'walk-in';
};

const resolveLeadStage = (value?: string): LeadStage => {
  const normalizedValue = normalizeString(value).toLowerCase();

  if (leadStages.includes(normalizedValue as LeadStage)) {
    return normalizedValue as LeadStage;
  }

  return 'new';
};

const resolveUserRecordKind = (record: UserCrmRecord) => {
  const candidates = [record.membershipStatus, record.status, record.purpose].map((value) =>
    normalizeString(value).toLowerCase()
  );

  if (
    candidates.some((value) =>
      [
        'member',
        'members',
        'enrolled',
        'erolled',
        'enroled',
        'enroll',
        'enrol',
        'active',
        'expired',
        'frozen',
      ].includes(value)
    )
  ) {
    return 'member' as const;
  }

  if (candidates.some((value) => value === 'trial')) {
    return 'trial' as const;
  }

  if (
    candidates.some(
      (value) => value === 'enquiry' || value === 'inquiry' || value === 'lead'
    )
  ) {
    return 'enquiry' as const;
  }

  return null;
};

const resolveMemberProgram = (...values: Array<string | undefined>): MemberProgram => {
  const normalizedValue = values
    .map((value) => normalizeString(value).toLowerCase())
    .filter(Boolean)
    .join(' ');

  if (normalizedValue.includes('personal') || normalizedValue.includes(' pt')) {
    return 'pt';
  }

  if (normalizedValue.includes('mma')) {
    return 'mma';
  }

  if (normalizedValue.includes('calisthenics')) {
    return 'calisthenics';
  }

  return 'mma';
};

const resolveMemberPlan = (...values: Array<string | undefined>): MemberPlan => {
  const normalizedValue = values
    .map((value) => normalizeString(value).toLowerCase())
    .filter(Boolean)
    .join(' ');

  if (
    normalizedValue.includes('half-year') ||
    normalizedValue.includes('half year') ||
    normalizedValue.includes('halfyear') ||
    normalizedValue.includes('6 month') ||
    normalizedValue.includes('six month') ||
    normalizedValue.includes('semi')
  ) {
    return 'half-yearly';
  }

  if (
    normalizedValue.includes('quarter') ||
    normalizedValue.includes('3 month') ||
    normalizedValue.includes('three month')
  ) {
    return 'quarterly';
  }

  return 'monthly';
};

const resolveUserLeadStage = (record: UserCrmRecord) =>
  resolveLeadStage(record.enquiryStatus ?? record.status);

const resolveUserTrialStatus = (record: UserCrmRecord): TrialStatus => {
  const candidates = [record.trialStatus, record.status].map((value) =>
    normalizeString(value).toLowerCase()
  );

  const matchedStatus = candidates.find((value) =>
    trialStatuses.includes(value as TrialStatus)
  );

  if (matchedStatus) {
    return matchedStatus as TrialStatus;
  }

  return 'booked';
};

const inferMemberExpiryDate = (
  joinDate: string,
  plan: MemberPlan,
  rawDuration?: string
) => {
  const normalizedDuration = normalizeString(rawDuration).toLowerCase();

  if (normalizedDuration.includes('1 day') || normalizedDuration.includes('one day')) {
    return joinDate;
  }

  if (normalizedDuration.includes('7 day') || normalizedDuration.includes('week')) {
    return addDaysToDateString(joinDate, 6) ?? joinDate;
  }

  const monthsToAdd =
    plan === 'half-yearly' ? 6 : plan === 'quarterly' ? 3 : 1;
  const endBoundary = addMonthsToDateString(joinDate, monthsToAdd);

  if (!endBoundary) {
    return joinDate;
  }

  return addDaysToDateString(endBoundary, -1) ?? endBoundary;
};

const resolveUserMemberStatus = (
  record: UserCrmRecord,
  fallbackExpiryDate?: string
): MemberStatus => {
  const candidates = [record.membershipStatus, record.status].map((value) =>
    normalizeString(value).toLowerCase()
  );

  if (candidates.some((value) => value === 'frozen' || value === 'freeze')) {
    return 'frozen';
  }

  if (candidates.some((value) => value === 'expired')) {
    return 'expired';
  }

  const expiryDate =
    normalizeString(
      typeof record.expiryDate === 'string' ? record.expiryDate : undefined
    ) ||
    toDateOnlyString(record.expiryDate) ||
    fallbackExpiryDate;
  const expiryDateValue = parseDateOnly(expiryDate);

  if (expiryDateValue) {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (expiryDateValue < today) {
      return 'expired';
    }
  }

  return 'active';
};

const compactStrings = (values: Array<string | undefined>) =>
  values.map((value) => normalizeString(value)).filter(Boolean);

const buildEnquiryNotes = (record: KioskEnquiryRecord) => {
  const summaryParts = compactStrings([
    record.message,
    record.experience ? `Experience: ${record.experience}` : undefined,
    record.exerciseType ? `Exercise type: ${record.exerciseType}` : undefined,
    record.days ? `Days: ${record.days}` : undefined,
    record.duration ? `Duration: ${record.duration}` : undefined,
    record.batchType ? `Batch: ${record.batchType}` : undefined,
    record.batchTime ? `Time: ${record.batchTime}` : undefined,
    typeof record.price === 'number' ? `Price: ${record.price}` : undefined,
    record.injury
      ? `Injury details: ${normalizeString(record.injuryDetails) || 'Yes'}`
      : undefined,
  ]);

  return summaryParts.join(' | ') || undefined;
};

const buildUserRecordNotes = (
  record: UserCrmRecord,
  recordKind: 'enquiry' | 'trial'
) => {
  const summaryParts = compactStrings([
    recordKind === 'enquiry' ? record.enquiryMessage : undefined,
    recordKind === 'trial'
      ? normalizeString(record.trialNotes) || normalizeString(record.notes) || undefined
      : undefined,
    record.experience ? `Experience: ${record.experience}` : undefined,
    record.exerciseType ? `Exercise type: ${record.exerciseType}` : undefined,
    record.days ? `Days: ${record.days}` : undefined,
    record.duration ? `Duration: ${record.duration}` : undefined,
    record.batchType ? `Batch: ${record.batchType}` : undefined,
    record.batchTime ? `Time: ${record.batchTime}` : undefined,
    typeof record.price === 'number' ? `Price: ${record.price}` : undefined,
    record.paymentStatus ? `Payment: ${record.paymentStatus}` : undefined,
    record.injury
      ? `Injury details: ${normalizeString(record.injuryDetails) || 'Yes'}`
      : undefined,
  ]);

  return summaryParts.join(' | ') || undefined;
};

const mapEnquiryRecordToLead = (docId: string, record: KioskEnquiryRecord): Lead => {
  const createdAt = toIsoDateString(record.createdAt) ?? new Date(0).toISOString();
  const updatedAt = toIsoDateString(record.updatedAt) ?? createdAt;

  return {
    id: toEnquiryLeadId(docId),
    name: normalizeString(record.name) || 'Unknown lead',
    phone: normalizePhone(record.phone),
    age: typeof record.age === 'number' ? record.age : undefined,
    gender: normalizeString(record.gender) || undefined,
    trainingType: normalizeString(record.exerciseType) || undefined,
    experience: normalizeString(record.experience) || undefined,
    source: resolveLeadSource(record.source),
    stage: resolveLeadStage(record.status),
    programInterestedIn:
      normalizeString(record.program) ||
      normalizeString(record.primaryGoal) ||
      normalizeString(record.exerciseType) ||
      undefined,
    assignedTo: normalizeString(record.assignedTo) || undefined,
    followUpDate: normalizeString(record.followUpDate) || undefined,
    notes: buildEnquiryNotes(record),
    captureMode: record.captureMode ?? 'walk-in',
    intakeChannel: record.intakeChannel ?? 'walk-in-form',
    externalFormId: normalizeString(record.externalFormId) || undefined,
    createdAt,
    updatedAt,
  };
};

const mapUserRecordToLead = (docId: string, record: UserCrmRecord): Lead => {
  const createdAt =
    toIsoDateString(record.enquiryCreatedAt) ??
    toIsoDateString(record.updatedAt) ??
    toIsoDateString(record.createdAt) ??
    new Date(0).toISOString();
  const updatedAt = toIsoDateString(record.updatedAt) ?? createdAt;

  return {
    id: toUserLeadId(docId),
    name: normalizeString(record.name) || 'Unknown lead',
    phone: normalizePhone(record.phone),
    age: typeof record.age === 'number' ? record.age : undefined,
    gender: normalizeString(record.gender) || undefined,
    trainingType: normalizeString(record.exerciseType) || undefined,
    experience: normalizeString(record.experience) || undefined,
    source: resolveLeadSource(record.enquirySource ?? record.source),
    stage: resolveUserLeadStage(record),
    programInterestedIn:
      normalizeString(record.program) ||
      normalizeString(record.primaryGoal) ||
      normalizeString(record.exerciseType) ||
      undefined,
    assignedTo: normalizeString(record.assignedCoach) || undefined,
    followUpDate: normalizeString(record.followUpDate) || undefined,
    notes: buildUserRecordNotes(record, 'enquiry'),
    captureMode: record.captureMode ?? 'walk-in',
    intakeChannel: record.intakeChannel ?? 'walk-in-form',
    externalFormId: normalizeString(record.externalFormId) || undefined,
    createdAt,
    updatedAt,
  };
};

const mapUserRecordToTrial = (docId: string, record: UserCrmRecord): TrialBooking => {
  const createdAt =
    toIsoDateString(record.createdAt) ??
    toIsoDateString(record.updatedAt) ??
    toIsoDateString(record.enquiryCreatedAt) ??
    new Date(0).toISOString();
  const trialDate =
    normalizeString(typeof record.trialDate === 'string' ? record.trialDate : undefined) ||
    toDateOnlyString(record.trialDate) ||
    toDateOnlyString(record.createdAt) ||
    toDateOnlyString(record.updatedAt) ||
    toDateOnlyString(record.enquiryCreatedAt) ||
    createdAt.slice(0, 10);

  return {
    id: toUserTrialId(docId),
    name: normalizeString(record.name) || 'Unknown trial',
    phone: normalizePhone(record.phone),
    age: typeof record.age === 'number' ? record.age : undefined,
    gender: normalizeString(record.gender) || undefined,
    trainingType: normalizeString(record.exerciseType) || undefined,
    experience: normalizeString(record.experience) || undefined,
    program: resolveMemberProgram(
      record.program,
      record.primaryGoal,
      record.exerciseType
    ),
    trialDate,
    timeSlot: normalizeString(record.batchTime) || normalizeString(record.timeSlot) || 'To be assigned',
    assignedCoach:
      normalizeString(record.assignedCoach) ||
      normalizeString(record.coach) ||
      'Unassigned',
    status: resolveUserTrialStatus(record),
    source: resolveTrialSource(record.source ?? record.enquirySource),
    notes: buildUserRecordNotes(record, 'trial'),
    createdAt,
  };
};

const mapUserRecordToMember = (docId: string, record: UserCrmRecord): Member => {
  const plan = resolveMemberPlan(record.duration);
  const joinDate =
    normalizeString(typeof record.joinDate === 'string' ? record.joinDate : undefined) ||
    toDateOnlyString(record.joinDate) ||
    toDateOnlyString(record.memberSince) ||
    toDateOnlyString(record.createdAt) ||
    toDateOnlyString(record.updatedAt) ||
    toDateOnlyString(record.enquiryCreatedAt) ||
    new Date().toISOString().slice(0, 10);
  const expiryDate =
    normalizeString(
      typeof record.expiryDate === 'string' ? record.expiryDate : undefined
    ) ||
    toDateOnlyString(record.expiryDate) ||
    inferMemberExpiryDate(joinDate, plan, record.duration) ||
    joinDate;

  return {
    id: toUserMemberId(docId),
    name: normalizeString(record.name) || 'Unknown member',
    phone: normalizePhone(record.phone),
    age: typeof record.age === 'number' ? record.age : undefined,
    gender: normalizeString(record.gender) || undefined,
    trainingType: normalizeString(record.exerciseType) || undefined,
    experience: normalizeString(record.experience) || undefined,
    program: resolveMemberProgram(
      record.program,
      record.primaryGoal,
      record.exerciseType
    ),
    plan,
    price: typeof record.price === 'number' ? record.price : 0,
    joinDate,
    expiryDate,
    status: resolveUserMemberStatus(record, expiryDate),
  };
};

const resolveFirestore = () => {
  const db = getFirebaseServerClient();

  if (!db) {
    return {
      data: null,
      error: toError(
        'Firebase server credentials are not configured. Add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.'
      ),
    };
  }

  return {
    data: db,
    error: null,
  };
};

const getCollectionRecords = async <TRecord>(collectionName: string) => {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: [] as TRecord[],
      error: firestoreResult.error,
    };
  }

  const snapshot = await firestoreResult.data.collection(collectionName).get();

  return {
    data: snapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data() as TRecord),
    error: null,
  };
};

export async function listLeadRecords(): Promise<RepositoryResult<Lead[]>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: [],
      error: firestoreResult.error,
    };
  }

  const [leadSnapshot, enquirySnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data.collection(collections.leads).get(),
    firestoreResult.data.collection(collections.enquiries).get(),
    firestoreResult.data.collection(collections.users).get(),
  ]);

  const primaryLeads = leadSnapshot.docs.map(
    (doc: QueryDocumentSnapshot) => doc.data() as Lead
  );
  const enquiryLeads = enquirySnapshot.docs.map((doc: QueryDocumentSnapshot) =>
    mapEnquiryRecordToLead(doc.id, doc.data() as KioskEnquiryRecord)
  );
  const userLeads = userSnapshot.docs
    .map((doc: QueryDocumentSnapshot) => ({
      id: doc.id,
      data: doc.data() as UserCrmRecord,
    }))
    .filter((record) => resolveUserRecordKind(record.data) === 'enquiry')
    .map((record) => mapUserRecordToLead(record.id, record.data));

  const leadsByKey = new Map<string, Lead>();
  const mergeLead = (lead: Lead) => {
    const phone = normalizePhone(lead.phone);
    const key = phone ? `phone:${phone}` : `id:${lead.id}`;
    const existingLead = leadsByKey.get(key);
    const nextTimestamp = lead.updatedAt || lead.createdAt;
    const existingTimestamp = existingLead?.updatedAt || existingLead?.createdAt;

    if (!existingLead || (nextTimestamp ?? '').localeCompare(existingTimestamp ?? '') >= 0) {
      leadsByKey.set(key, lead);
    }
  };

  primaryLeads.forEach(mergeLead);
  enquiryLeads.forEach(mergeLead);
  userLeads.forEach(mergeLead);

  return {
    data: sortByDateDescending([...leadsByKey.values()], (lead) => lead.createdAt),
    error: null,
  };
}

export async function createLeadRecord(
  input: CreateLeadRecordInput
): Promise<RepositoryResult<Lead | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const now = new Date().toISOString();
  const record: Lead = {
    id: createRecordId('lead'),
    name: input.name.trim(),
    phone: input.phone.trim(),
    source: input.source,
    stage: input.stage ?? 'new',
    programInterestedIn: normalizeString(input.programInterestedIn) || undefined,
    followUp1: normalizeString(input.followUp1) || undefined,
    followUp2: normalizeString(input.followUp2) || undefined,
    followUp3: normalizeString(input.followUp3) || undefined,
    assignedTo: normalizeString(input.assignedTo) || undefined,
    followUpDate: normalizeString(input.followUpDate) || undefined,
    notes: normalizeString(input.notes) || undefined,
    captureMode: input.captureMode,
    intakeChannel: input.intakeChannel,
    externalFormId: normalizeString(input.externalFormId) || undefined,
    createdAt: now,
    updatedAt: now,
  };

  await firestoreResult.data
    .collection(collections.leads)
    .doc(record.id)
    .set(record);

  return {
    data: record,
    error: null,
  };
}

export async function updateLeadRecord(
  input: UpdateLeadRecordInput
): Promise<RepositoryResult<Lead | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const docRef = firestoreResult.data.collection(collections.leads).doc(input.id);
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    if (isEnquiryLeadId(input.id)) {
      const enquiryDocId = fromEnquiryLeadId(input.id);
      const enquiryDocRef = firestoreResult.data
        .collection(collections.enquiries)
        .doc(enquiryDocId);
      const enquirySnapshot = await enquiryDocRef.get();

      if (!enquirySnapshot.exists) {
        return {
          data: null,
          error: toError('Lead not found.'),
        };
      }

      const existingEnquiry = enquirySnapshot.data() as KioskEnquiryRecord;
      const now = new Date().toISOString();
      const updatedEnquiry: KioskEnquiryRecord = {
        ...existingEnquiry,
        status: input.stage ?? existingEnquiry.status,
        program:
          input.programInterestedIn !== undefined
            ? normalizeString(input.programInterestedIn) || undefined
            : existingEnquiry.program,
        message:
          input.notes !== undefined
            ? normalizeString(input.notes) || undefined
            : existingEnquiry.message,
        assignedTo:
          input.assignedTo !== undefined
            ? normalizeString(input.assignedTo) || undefined
            : existingEnquiry.assignedTo,
        followUpDate:
          input.followUpDate !== undefined
            ? normalizeString(input.followUpDate) || undefined
            : existingEnquiry.followUpDate,
        captureMode: input.captureMode ?? existingEnquiry.captureMode,
        intakeChannel: input.intakeChannel ?? existingEnquiry.intakeChannel,
        externalFormId: input.externalFormId ?? existingEnquiry.externalFormId,
        updatedAt: now,
      };

      await enquiryDocRef.set(updatedEnquiry, { merge: true });

      return {
        data: mapEnquiryRecordToLead(enquiryDocId, updatedEnquiry),
        error: null,
      };
    }

    if (isUserLeadId(input.id)) {
      const userDocId = fromUserLeadId(input.id);
      const userDocRef = firestoreResult.data.collection(collections.users).doc(userDocId);
      const userSnapshot = await userDocRef.get();

      if (!userSnapshot.exists) {
        return {
          data: null,
          error: toError('Lead not found.'),
        };
      }

      const existingUser = userSnapshot.data() as UserCrmRecord;
      const now = new Date().toISOString();
      const updatedUser: UserCrmRecord = {
        ...existingUser,
        purpose: normalizeString(existingUser.purpose) || 'enquiry',
        status:
          resolveUserRecordKind(existingUser) === 'enquiry'
            ? normalizeString(existingUser.status) || 'enquiry'
            : 'enquiry',
        enquiryStatus: input.stage ?? existingUser.enquiryStatus ?? 'new',
        program:
          input.programInterestedIn !== undefined
            ? normalizeString(input.programInterestedIn) || undefined
            : existingUser.program,
        primaryGoal:
          input.programInterestedIn !== undefined
            ? normalizeString(input.programInterestedIn) || undefined
            : existingUser.primaryGoal,
        enquiryMessage:
          input.notes !== undefined
            ? normalizeString(input.notes) || undefined
            : existingUser.enquiryMessage,
        assignedCoach:
          input.assignedTo !== undefined
            ? normalizeString(input.assignedTo) || undefined
            : existingUser.assignedCoach,
        followUpDate:
          input.followUpDate !== undefined
            ? normalizeString(input.followUpDate) || undefined
            : existingUser.followUpDate,
        captureMode: input.captureMode ?? existingUser.captureMode,
        intakeChannel: input.intakeChannel ?? existingUser.intakeChannel,
        externalFormId: input.externalFormId ?? existingUser.externalFormId,
        updatedAt: now,
      };

      await userDocRef.set(updatedUser, { merge: true });

      return {
        data: mapUserRecordToLead(userDocId, updatedUser),
        error: null,
      };
    }

    return {
      data: null,
      error: toError('Lead not found.'),
    };
  }

  const existingLead = snapshot.data() as Lead;
  const updatedLead: Lead = {
    ...existingLead,
    stage: input.stage ?? existingLead.stage,
    programInterestedIn:
      input.programInterestedIn !== undefined
        ? normalizeString(input.programInterestedIn) || undefined
        : existingLead.programInterestedIn,
    followUp1:
      input.followUp1 !== undefined
        ? normalizeString(input.followUp1) || undefined
        : existingLead.followUp1,
    followUp2:
      input.followUp2 !== undefined
        ? normalizeString(input.followUp2) || undefined
        : existingLead.followUp2,
    followUp3:
      input.followUp3 !== undefined
        ? normalizeString(input.followUp3) || undefined
        : existingLead.followUp3,
    assignedTo:
      input.assignedTo !== undefined
        ? normalizeString(input.assignedTo) || undefined
        : existingLead.assignedTo,
    followUpDate:
      input.followUpDate !== undefined
        ? normalizeString(input.followUpDate) || undefined
        : existingLead.followUpDate,
    notes:
      input.notes !== undefined
        ? normalizeString(input.notes) || undefined
        : existingLead.notes,
    captureMode: input.captureMode ?? existingLead.captureMode,
    intakeChannel: input.intakeChannel ?? existingLead.intakeChannel,
    externalFormId: input.externalFormId ?? existingLead.externalFormId,
    updatedAt: new Date().toISOString(),
  };

  await docRef.set(updatedLead);

  return {
    data: updatedLead,
    error: null,
  };
}

export async function findLeadRecordByPhone(
  phone: string
): Promise<RepositoryResult<Lead | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const normalizedPhone = normalizeString(phone);

  if (!normalizedPhone) {
    return {
      data: null,
      error: null,
    };
  }

  const [leadSnapshot, enquirySnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data
      .collection(collections.leads)
      .where('phone', '==', normalizedPhone)
      .get(),
    firestoreResult.data
      .collection(collections.enquiries)
      .where('phone', '==', normalizedPhone)
      .get(),
    firestoreResult.data
      .collection(collections.users)
      .where('phone', '==', normalizedPhone)
      .get(),
  ]);

  const leads = sortByDateDescending<Lead>(
    [
      ...leadSnapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data() as Lead),
      ...enquirySnapshot.docs.map((doc: QueryDocumentSnapshot) =>
        mapEnquiryRecordToLead(doc.id, doc.data() as KioskEnquiryRecord)
      ),
      ...userSnapshot.docs
        .map((doc: QueryDocumentSnapshot) => ({
          id: doc.id,
          data: doc.data() as UserCrmRecord,
        }))
        .filter((record) => resolveUserRecordKind(record.data) === 'enquiry')
        .map((record) => mapUserRecordToLead(record.id, record.data)),
    ],
    (lead) => lead.updatedAt || lead.createdAt
  );

  return {
    data: leads[0] ?? null,
    error: null,
  };
}

export async function ensureLeadRecord(
  input: CreateLeadRecordInput
): Promise<RepositoryResult<Lead | null>> {
  const existingLeadResult = await findLeadRecordByPhone(input.phone);

  if (existingLeadResult.error) {
    return existingLeadResult;
  }

  const existingLead = existingLeadResult.data;

  if (!existingLead) {
    return createLeadRecord(input);
  }

  const shouldPromoteStage =
    existingLead.stage === 'new' || existingLead.stage === 'contacted';

  return updateLeadRecord({
    id: existingLead.id,
    stage: shouldPromoteStage ? input.stage ?? existingLead.stage : existingLead.stage,
    notes: existingLead.notes ?? input.notes,
    captureMode: input.captureMode ?? existingLead.captureMode,
    intakeChannel: input.intakeChannel ?? existingLead.intakeChannel,
    externalFormId: input.externalFormId ?? existingLead.externalFormId,
  });
}

export async function listCallLogRecords(): Promise<RepositoryResult<CallLog[]>> {
  const result = await getCollectionRecords<CallLog>(collections.callLogs);

  return {
    data: sortByDateDescending(result.data, (callLog) => callLog.timestamp),
    error: result.error,
  };
}

export async function createCallLogRecord(
  input: CreateCallLogRecordInput
): Promise<RepositoryResult<CallLog | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const record: CallLog = {
    id: createRecordId('call'),
    contactName: input.contactName.trim(),
    phone: input.phone.trim(),
    direction: input.direction,
    status: input.status,
    durationSeconds: input.durationSeconds,
    assignedStaff: input.assignedStaff.trim(),
    timestamp: input.timestamp,
    source: input.source,
    notes: normalizeString(input.notes) || undefined,
  };

  await firestoreResult.data
    .collection(collections.callLogs)
    .doc(record.id)
    .set(record);

  return {
    data: record,
    error: null,
  };
}

export async function updateCallLogStatusRecord(input: {
  id: string;
  status: CallStatus;
}): Promise<RepositoryResult<CallLog | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const docRef = firestoreResult.data
    .collection(collections.callLogs)
    .doc(input.id);
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    return {
      data: null,
      error: toError('Call log not found.'),
    };
  }

  const existingRecord = snapshot.data() as CallLog;
  const updatedRecord: CallLog = {
    ...existingRecord,
    status: input.status,
  };

  await docRef.set(updatedRecord);

  return {
    data: updatedRecord,
    error: null,
  };
}

export async function findMemberRecordByPhone(
  phone: string
): Promise<RepositoryResult<Member | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const normalizedPhone = normalizeString(phone);

  if (!normalizedPhone) {
    return {
      data: null,
      error: null,
    };
  }

  const [memberSnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data
      .collection(collections.members)
      .where('phone', '==', normalizedPhone)
      .get(),
    firestoreResult.data
      .collection(collections.users)
      .where('phone', '==', normalizedPhone)
      .get(),
  ]);

  const primaryMember = memberSnapshot.docs[0]?.data() as Member | undefined;

  if (primaryMember) {
    return {
      data: primaryMember,
      error: null,
    };
  }

  const members = sortByDateDescending<Member>(
    userSnapshot.docs
      .map((doc: QueryDocumentSnapshot) => ({
        id: doc.id,
        data: doc.data() as UserCrmRecord,
      }))
      .filter((record) => resolveUserRecordKind(record.data) === 'member')
      .map((record) => mapUserRecordToMember(record.id, record.data)),
    (member) => member.joinDate || member.expiryDate
  );

  return {
    data: members[0] ?? null,
    error: null,
  };
}

export async function listMemberRecords(): Promise<RepositoryResult<Member[]>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: [],
      error: firestoreResult.error,
    };
  }

  const [memberSnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data.collection(collections.members).get(),
    firestoreResult.data.collection(collections.users).get(),
  ]);

  const primaryMembers = memberSnapshot.docs.map(
    (doc: QueryDocumentSnapshot) => doc.data() as Member
  );
  const userMembers = userSnapshot.docs
    .map((doc: QueryDocumentSnapshot) => ({
      id: doc.id,
      data: doc.data() as UserCrmRecord,
    }))
    .filter((record) => resolveUserRecordKind(record.data) === 'member')
    .map((record) => mapUserRecordToMember(record.id, record.data));

  const membersByKey = new Map<string, Member>();

  primaryMembers.forEach((member) => {
    const phone = normalizePhone(member.phone);
    const key = phone ? `phone:${phone}` : `id:${member.id}`;
    membersByKey.set(key, member);
  });

  userMembers.forEach((member) => {
    const phone = normalizePhone(member.phone);
    const key = phone ? `phone:${phone}` : `id:${member.id}`;
    const existingMember = membersByKey.get(key);

    if (!existingMember) {
      membersByKey.set(key, member);
      return;
    }

    const existingIsPrimary = !isUserMemberId(existingMember.id);
    const memberIsPrimary = !isUserMemberId(member.id);

    if (memberIsPrimary && !existingIsPrimary) {
      membersByKey.set(key, member);
      return;
    }

    if (!existingIsPrimary) {
      const nextTimestamp = member.joinDate || member.expiryDate;
      const existingTimestamp = existingMember.joinDate || existingMember.expiryDate;

      if ((nextTimestamp ?? '').localeCompare(existingTimestamp ?? '') >= 0) {
        membersByKey.set(key, member);
      }
    }
  });

  return {
    data: sortByDateDescending(
      [...membersByKey.values()],
      (member) => member.joinDate || member.expiryDate
    ),
    error: null,
  };
}

export async function createMemberRecord(
  input: CreateMemberRecordInput
): Promise<RepositoryResult<Member | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const record: Member = {
    id: createRecordId('mem'),
    name: input.name.trim(),
    phone: input.phone.trim(),
    program: input.program,
    plan: input.plan,
    price: input.price,
    joinDate: input.joinDate,
    expiryDate: input.expiryDate,
    status: input.status ?? 'active',
  };

  await firestoreResult.data
    .collection(collections.members)
    .doc(record.id)
    .set(record);

  return {
    data: record,
    error: null,
  };
}

export async function updateMemberRecord(
  input: UpdateMemberRecordInput
): Promise<RepositoryResult<Member | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const docRef = firestoreResult.data.collection(collections.members).doc(input.id);
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    if (!isUserMemberId(input.id)) {
      return {
        data: null,
        error: toError('Member not found.'),
      };
    }

    const userDocId = fromUserMemberId(input.id);
    const userDocRef = firestoreResult.data.collection(collections.users).doc(userDocId);
    const userSnapshot = await userDocRef.get();

    if (!userSnapshot.exists) {
      return {
        data: null,
        error: toError('Member not found.'),
      };
    }

    const existingUser = userSnapshot.data() as UserCrmRecord;
    const now = new Date().toISOString();
    const updatedUser: UserCrmRecord = {
      ...existingUser,
      purpose: normalizeString(existingUser.purpose) || 'member',
      status: normalizeString(existingUser.status) || 'enrolled',
      membershipStatus: input.status ?? existingUser.membershipStatus ?? 'active',
      program:
        input.program !== undefined
          ? normalizeString(input.program) || undefined
          : existingUser.program,
      duration:
        input.plan !== undefined
          ? normalizeString(input.plan) || undefined
          : existingUser.duration,
      price: input.price ?? existingUser.price,
      joinDate:
        input.joinDate !== undefined
          ? normalizeString(input.joinDate) || undefined
          : existingUser.joinDate,
      expiryDate:
        input.expiryDate !== undefined
          ? normalizeString(input.expiryDate) || undefined
          : existingUser.expiryDate,
      updatedAt: now,
    };

    await userDocRef.set(updatedUser, { merge: true });

    return {
      data: mapUserRecordToMember(userDocId, updatedUser),
      error: null,
    };
  }

  const existingMember = snapshot.data() as Member;
  const updatedMember: Member = {
    ...existingMember,
    program: input.program ?? existingMember.program,
    plan: input.plan ?? existingMember.plan,
    price: input.price ?? existingMember.price,
    joinDate: input.joinDate ?? existingMember.joinDate,
    expiryDate: input.expiryDate ?? existingMember.expiryDate,
    status: input.status ?? existingMember.status,
  };

  await docRef.set(updatedMember);

  return {
    data: updatedMember,
    error: null,
  };
}

export async function listTrialRecords(): Promise<RepositoryResult<TrialBooking[]>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: [],
      error: firestoreResult.error,
    };
  }

  const [trialSnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data.collection(collections.trials).get(),
    firestoreResult.data.collection(collections.users).get(),
  ]);

  const primaryTrials = trialSnapshot.docs.map(
    (doc: QueryDocumentSnapshot) => doc.data() as TrialBooking
  );
  const userTrials = userSnapshot.docs
    .map((doc: QueryDocumentSnapshot) => ({
      id: doc.id,
      data: doc.data() as UserCrmRecord,
    }))
    .filter((record) => resolveUserRecordKind(record.data) === 'trial')
    .map((record) => mapUserRecordToTrial(record.id, record.data));

  const trialsByKey = new Map<string, TrialBooking>();
  const mergeTrial = (trial: TrialBooking) => {
    const phone = normalizePhone(trial.phone);
    const key = phone ? `phone:${phone}:date:${trial.trialDate}` : `id:${trial.id}`;
    const existingTrial = trialsByKey.get(key);
    const nextTimestamp = trial.createdAt || trial.trialDate;
    const existingTimestamp = existingTrial?.createdAt || existingTrial?.trialDate;

    if (!existingTrial || (nextTimestamp ?? '').localeCompare(existingTimestamp ?? '') >= 0) {
      trialsByKey.set(key, trial);
    }
  };

  primaryTrials.forEach(mergeTrial);
  userTrials.forEach(mergeTrial);

  return {
    data: sortByDateDescending([...trialsByKey.values()], (trial) =>
      trial.createdAt || trial.trialDate
    ),
    error: null,
  };
}

export async function updateTrialRecord(
  input: UpdateTrialRecordInput
): Promise<RepositoryResult<TrialBooking | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const docRef = firestoreResult.data.collection(collections.trials).doc(input.id);
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    if (!isUserTrialId(input.id)) {
      return {
        data: null,
        error: toError('Trial not found.'),
      };
    }

    const userDocId = fromUserTrialId(input.id);
    const userDocRef = firestoreResult.data.collection(collections.users).doc(userDocId);
    const userSnapshot = await userDocRef.get();

    if (!userSnapshot.exists) {
      return {
        data: null,
        error: toError('Trial not found.'),
      };
    }

    const existingUser = userSnapshot.data() as UserCrmRecord;
    const now = new Date().toISOString();
    const updatedUser: UserCrmRecord = {
      ...existingUser,
      purpose: normalizeString(existingUser.purpose) || 'trial',
      status:
        resolveUserRecordKind(existingUser) === 'trial'
          ? normalizeString(existingUser.status) || 'trial'
          : 'trial',
      program:
        input.program !== undefined
          ? normalizeString(input.program) || undefined
          : existingUser.program,
      trialDate:
        input.trialDate !== undefined ? normalizeString(input.trialDate) || undefined : existingUser.trialDate,
      batchTime:
        input.timeSlot !== undefined
          ? normalizeString(input.timeSlot) || undefined
          : existingUser.batchTime,
      timeSlot:
        input.timeSlot !== undefined
          ? normalizeString(input.timeSlot) || undefined
          : existingUser.timeSlot,
      assignedCoach:
        input.assignedCoach !== undefined
          ? normalizeString(input.assignedCoach) || undefined
          : existingUser.assignedCoach,
      source: input.source ?? existingUser.source,
      trialStatus: input.status ?? existingUser.trialStatus ?? 'booked',
      trialNotes:
        input.notes !== undefined
          ? normalizeString(input.notes) || undefined
          : existingUser.trialNotes,
      updatedAt: now,
    };

    await userDocRef.set(updatedUser, { merge: true });

    return {
      data: mapUserRecordToTrial(userDocId, updatedUser),
      error: null,
    };
  }

  const existingTrial = snapshot.data() as TrialBooking;
  const updatedTrial: TrialBooking = {
    ...existingTrial,
    program: input.program ?? existingTrial.program,
    trialDate: input.trialDate ?? existingTrial.trialDate,
    timeSlot:
      input.timeSlot !== undefined
        ? normalizeString(input.timeSlot) || 'To be assigned'
        : existingTrial.timeSlot,
    assignedCoach:
      input.assignedCoach !== undefined
        ? normalizeString(input.assignedCoach) || 'Unassigned'
        : existingTrial.assignedCoach,
    status: input.status ?? existingTrial.status,
    source: input.source ?? existingTrial.source,
    notes:
      input.notes !== undefined
        ? normalizeString(input.notes) || undefined
        : existingTrial.notes,
  };

  await docRef.set(updatedTrial);

  return {
    data: updatedTrial,
    error: null,
  };
}

export async function findLatestTrialRecordByPhone(
  phone: string
): Promise<RepositoryResult<TrialBooking | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const normalizedPhone = normalizeString(phone);

  if (!normalizedPhone) {
    return {
      data: null,
      error: null,
    };
  }

  const [trialSnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data
      .collection(collections.trials)
      .where('phone', '==', normalizedPhone)
      .get(),
    firestoreResult.data
      .collection(collections.users)
      .where('phone', '==', normalizedPhone)
      .get(),
  ]);

  const trials = sortByDateDescending<TrialBooking>(
    [
      ...trialSnapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data() as TrialBooking),
      ...userSnapshot.docs
        .map((doc: QueryDocumentSnapshot) => ({
          id: doc.id,
          data: doc.data() as UserCrmRecord,
        }))
        .filter((record) => resolveUserRecordKind(record.data) === 'trial')
        .map((record) => mapUserRecordToTrial(record.id, record.data)),
    ],
    (trial) => trial.trialDate || trial.createdAt
  );

  return {
    data: trials[0] ?? null,
    error: null,
  };
}

export async function findTrialRecordByPhoneAndDate(
  phone: string,
  trialDate: string
): Promise<RepositoryResult<TrialBooking | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const normalizedPhone = normalizeString(phone);

  if (!normalizedPhone || !trialDate) {
    return {
      data: null,
      error: null,
    };
  }

  const [trialSnapshot, userSnapshot] = await Promise.all([
    firestoreResult.data
      .collection(collections.trials)
      .where('phone', '==', normalizedPhone)
      .where('trialDate', '==', trialDate)
      .get(),
    firestoreResult.data
      .collection(collections.users)
      .where('phone', '==', normalizedPhone)
      .get(),
  ]);

  const userTrial = userSnapshot.docs
    .map((doc: QueryDocumentSnapshot) => ({
      id: doc.id,
      data: doc.data() as UserCrmRecord,
    }))
    .filter((record) => resolveUserRecordKind(record.data) === 'trial')
    .map((record) => mapUserRecordToTrial(record.id, record.data))
    .find((record) => record.trialDate === trialDate);

  return {
    data:
      (trialSnapshot.docs[0]?.data() as TrialBooking | undefined) ??
      userTrial ??
      null,
    error: null,
  };
}

export async function createTrialRecord(
  input: CreateTrialRecordInput
): Promise<RepositoryResult<TrialBooking | null>> {
  const firestoreResult = resolveFirestore();

  if (!firestoreResult.data) {
    return {
      data: null,
      error: firestoreResult.error,
    };
  }

  const record: TrialBooking = {
    id: createRecordId('trial'),
    leadId: normalizeString(input.leadId) || undefined,
    name: input.name.trim(),
    phone: input.phone.trim(),
    program: input.program,
    trialDate: input.trialDate,
    timeSlot: input.timeSlot.trim(),
    assignedCoach: normalizeString(input.assignedCoach) || 'Unassigned coach',
    status: input.status ?? 'booked',
    source: input.source,
    notes: normalizeString(input.notes) || undefined,
    createdAt: new Date().toISOString(),
  };

  await firestoreResult.data
    .collection(collections.trials)
    .doc(record.id)
    .set(record);

  return {
    data: record,
    error: null,
  };
}
