import type { AttendanceStatus } from '@/types/attendance';
import type {
  InboxContactType,
  InboxConversationStatus,
  InboxMessageDeliveryStatus,
  InboxMessageDirection,
  InboxSource,
} from '@/types/inbox';
import type { LeadSource, LeadStage } from '@/types/lead';
import type { MemberPlan, MemberProgram, MemberStatus } from '@/types/member';
import type { PaymentMethod, PaymentStatus } from '@/types/payment';
import type { RenewalStatus } from '@/types/renewal';
import type { StaffRole } from '@/types/settings';
import type { TrialSource, TrialStatus } from '@/types/trial';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ActivityLogModule =
  | 'dashboard'
  | 'leads'
  | 'members'
  | 'trials'
  | 'payments'
  | 'renewals'
  | 'pt-clients'
  | 'batches'
  | 'staff'
  | 'attendance'
  | 'reports'
  | 'system';

export type IntegrationProvider = 'meta';
export type IntegrationEventStatus =
  | 'pending'
  | 'processed'
  | 'ignored'
  | 'failed';
export type LeadFormTargetModule = 'lead' | 'trial';

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: StaffRole;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role: StaffRole;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          role?: StaffRole;
          created_at?: string;
        };
      };
      leads: {
        Row: {
          id: string;
          name: string;
          phone: string;
          source: LeadSource;
          stage: LeadStage;
          assigned_to: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          source: LeadSource;
          stage: LeadStage;
          assigned_to?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          source?: LeadSource;
          stage?: LeadStage;
          assigned_to?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      members: {
        Row: {
          id: string;
          name: string;
          phone: string;
          program: MemberProgram;
          plan: MemberPlan;
          status: MemberStatus;
          join_date: string;
          expiry_date: string;
          assigned_to: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          program: MemberProgram;
          plan: MemberPlan;
          status: MemberStatus;
          join_date: string;
          expiry_date: string;
          assigned_to?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          program?: MemberProgram;
          plan?: MemberPlan;
          status?: MemberStatus;
          join_date?: string;
          expiry_date?: string;
          assigned_to?: string | null;
        };
      };
      trials: {
        Row: {
          id: string;
          lead_id: string | null;
          name: string;
          phone: string;
          program: MemberProgram;
          trial_date: string;
          time_slot: string | null;
          coach: string | null;
          source: TrialSource | null;
          status: TrialStatus;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lead_id?: string | null;
          name: string;
          phone: string;
          program: MemberProgram;
          trial_date: string;
          time_slot?: string | null;
          coach?: string | null;
          source?: TrialSource | null;
          status: TrialStatus;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string | null;
          name?: string;
          phone?: string;
          program?: MemberProgram;
          trial_date?: string;
          time_slot?: string | null;
          coach?: string | null;
          source?: TrialSource | null;
          status?: TrialStatus;
          notes?: string | null;
          created_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          member_id: string;
          amount: number;
          method: PaymentMethod;
          status: PaymentStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          amount: number;
          method: PaymentMethod;
          status: PaymentStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          member_id?: string;
          amount?: number;
          method?: PaymentMethod;
          status?: PaymentStatus;
          created_at?: string;
        };
      };
      renewals: {
        Row: {
          id: string;
          member_id: string;
          due_date: string;
          status: RenewalStatus;
          amount: number;
        };
        Insert: {
          id?: string;
          member_id: string;
          due_date: string;
          status: RenewalStatus;
          amount: number;
        };
        Update: {
          id?: string;
          member_id?: string;
          due_date?: string;
          status?: RenewalStatus;
          amount?: number;
        };
      };
      pt_clients: {
        Row: {
          id: string;
          member_id: string;
          trainer: string | null;
          sessions_total: number;
          sessions_left: number;
        };
        Insert: {
          id?: string;
          member_id: string;
          trainer?: string | null;
          sessions_total: number;
          sessions_left: number;
        };
        Update: {
          id?: string;
          member_id?: string;
          trainer?: string | null;
          sessions_total?: number;
          sessions_left?: number;
        };
      };
      attendance: {
        Row: {
          id: string;
          member_id: string;
          date: string;
          status: AttendanceStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          member_id: string;
          date: string;
          status: AttendanceStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          member_id?: string;
          date?: string;
          status?: AttendanceStatus;
          created_at?: string;
        };
      };
      batches: {
        Row: {
          id: string;
          name: string;
          time: string;
          coach: string | null;
          capacity: number;
        };
        Insert: {
          id?: string;
          name: string;
          time: string;
          coach?: string | null;
          capacity: number;
        };
        Update: {
          id?: string;
          name?: string;
          time?: string;
          coach?: string | null;
          capacity?: number;
        };
      };
      activity_logs: {
        Row: {
          id: string;
          actor: string | null;
          action: string;
          module: ActivityLogModule;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor?: string | null;
          action: string;
          module: ActivityLogModule;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor?: string | null;
          action?: string;
          module?: ActivityLogModule;
          created_at?: string;
        };
      };
      inbox_conversations: {
        Row: {
          id: string;
          source: InboxSource;
          external_thread_id: string;
          external_contact_id: string | null;
          lead_id: string | null;
          member_id: string | null;
          trial_id: string | null;
          contact_name: string;
          phone: string;
          contact_type: InboxContactType;
          status: InboxConversationStatus;
          owner_name: string;
          program: MemberProgram | null;
          tags: Json;
          notes: string;
          stats: Json;
          last_message_preview: string;
          last_message_at: string;
          unread_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          source: InboxSource;
          external_thread_id: string;
          external_contact_id?: string | null;
          lead_id?: string | null;
          member_id?: string | null;
          trial_id?: string | null;
          contact_name: string;
          phone?: string;
          contact_type?: InboxContactType;
          status?: InboxConversationStatus;
          owner_name?: string;
          program?: MemberProgram | null;
          tags?: Json;
          notes?: string;
          stats?: Json;
          last_message_preview?: string;
          last_message_at?: string;
          unread_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          source?: InboxSource;
          external_thread_id?: string;
          external_contact_id?: string | null;
          lead_id?: string | null;
          member_id?: string | null;
          trial_id?: string | null;
          contact_name?: string;
          phone?: string;
          contact_type?: InboxContactType;
          status?: InboxConversationStatus;
          owner_name?: string;
          program?: MemberProgram | null;
          tags?: Json;
          notes?: string;
          stats?: Json;
          last_message_preview?: string;
          last_message_at?: string;
          unread_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      inbox_messages: {
        Row: {
          id: string;
          conversation_id: string;
          source: InboxSource;
          external_message_id: string | null;
          author: string;
          direction: InboxMessageDirection;
          text: string;
          delivery_status: InboxMessageDeliveryStatus;
          payload: Json;
          sent_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          source: InboxSource;
          external_message_id?: string | null;
          author: string;
          direction: InboxMessageDirection;
          text: string;
          delivery_status?: InboxMessageDeliveryStatus;
          payload?: Json;
          sent_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          source?: InboxSource;
          external_message_id?: string | null;
          author?: string;
          direction?: InboxMessageDirection;
          text?: string;
          delivery_status?: InboxMessageDeliveryStatus;
          payload?: Json;
          sent_at?: string;
          created_at?: string;
        };
      };
      integration_events: {
        Row: {
          id: string;
          provider: IntegrationProvider;
          event_type: string;
          source: InboxSource | null;
          external_event_id: string | null;
          payload: Json;
          status: IntegrationEventStatus;
          error_message: string | null;
          created_at: string;
          processed_at: string | null;
        };
        Insert: {
          id?: string;
          provider?: IntegrationProvider;
          event_type: string;
          source?: InboxSource | null;
          external_event_id?: string | null;
          payload?: Json;
          status?: IntegrationEventStatus;
          error_message?: string | null;
          created_at?: string;
          processed_at?: string | null;
        };
        Update: {
          id?: string;
          provider?: IntegrationProvider;
          event_type?: string;
          source?: InboxSource | null;
          external_event_id?: string | null;
          payload?: Json;
          status?: IntegrationEventStatus;
          error_message?: string | null;
          created_at?: string;
          processed_at?: string | null;
        };
      };
      lead_form_mappings: {
        Row: {
          id: string;
          form_id: string;
          form_name: string | null;
          source: LeadSource;
          target_module: LeadFormTargetModule;
          default_program: MemberProgram | null;
          default_time_slot: string | null;
          default_assigned_coach: string | null;
          auto_create_trial: boolean;
          notes: string | null;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          form_id: string;
          form_name?: string | null;
          source?: LeadSource;
          target_module?: LeadFormTargetModule;
          default_program?: MemberProgram | null;
          default_time_slot?: string | null;
          default_assigned_coach?: string | null;
          auto_create_trial?: boolean;
          notes?: string | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          form_id?: string;
          form_name?: string | null;
          source?: LeadSource;
          target_module?: LeadFormTargetModule;
          default_program?: MemberProgram | null;
          default_time_slot?: string | null;
          default_assigned_coach?: string | null;
          auto_create_trial?: boolean;
          notes?: string | null;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type TableName = keyof Database['public']['Tables'];

export type TableRow<TTable extends TableName> =
  Database['public']['Tables'][TTable]['Row'];

export type TableInsert<TTable extends TableName> =
  Database['public']['Tables'][TTable]['Insert'];

export type TableUpdate<TTable extends TableName> =
  Database['public']['Tables'][TTable]['Update'];
