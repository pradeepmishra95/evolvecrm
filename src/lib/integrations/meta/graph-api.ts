import 'server-only';

import {
  getMetaGraphApiBaseUrl,
  isMetaLeadgenConfigured,
  isMetaPageMessagingConfigured,
  isMetaWhatsappConfigured,
  metaPageAccessToken,
  metaPageId,
  metaWhatsappAccessToken,
  metaWhatsappPhoneNumberId,
} from '@/lib/integrations/meta/config';
import type {
  MetaLeadgenDetails,
  MetaMessagingSource,
} from '@/lib/integrations/meta/types';

interface MetaGraphApiResult<TData> {
  data: TData | null;
  error: Error | null;
}

interface MetaGraphApiRequestOptions {
  accessToken: string;
  body?: Record<string, unknown>;
  method?: 'GET' | 'POST';
  query?: Record<string, string | undefined>;
}

async function requestMetaGraphApi<TData>(
  path: string,
  options: MetaGraphApiRequestOptions
): Promise<MetaGraphApiResult<TData>> {
  const url = new URL(`${getMetaGraphApiBaseUrl()}/${path.replace(/^\//, '')}`);

  Object.entries(options.query ?? {}).forEach(([key, value]) => {
    if (value) {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${options.accessToken}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  let payload: unknown = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof (payload as { error?: { message?: string } }).error?.message ===
        'string'
        ? (payload as { error: { message: string } }).error.message
        : `Meta Graph API request failed with status ${response.status}.`;

    return {
      data: null,
      error: new Error(errorMessage),
    };
  }

  return {
    data: (payload as TData) ?? null,
    error: null,
  };
}

export async function fetchMetaLeadgenDetails(
  leadgenId: string
): Promise<MetaGraphApiResult<MetaLeadgenDetails>> {
  if (!isMetaLeadgenConfigured()) {
    return {
      data: null,
      error: new Error('Meta page access token is not configured.'),
    };
  }

  const result = await requestMetaGraphApi<{
    id: string;
    form_id?: string;
    created_time?: string;
    field_data?: Array<{ name?: string; values?: string[] }>;
  }>(leadgenId, {
    accessToken: metaPageAccessToken,
    query: {
      fields: 'id,form_id,created_time,field_data',
    },
  });

  if (result.error || !result.data) {
    return {
      data: null,
      error: result.error,
    };
  }

  return {
    data: {
      id: result.data.id,
      formId: result.data.form_id ?? '',
      createdTime: result.data.created_time ?? new Date().toISOString(),
      fieldData: (result.data.field_data ?? []).map((field) => ({
        name: field.name ?? '',
        values: field.values ?? [],
      })),
    },
    error: null,
  };
}

export async function sendMetaPageTextMessage(
  source: Extract<MetaMessagingSource, 'instagram' | 'facebook'>,
  recipientId: string,
  text: string
): Promise<MetaGraphApiResult<{ externalMessageId: string | null }>> {
  if (!isMetaPageMessagingConfigured()) {
    return {
      data: null,
      error: new Error(
        `Meta ${source} messaging is not configured. Add page id and access token.`
      ),
    };
  }

  const result = await requestMetaGraphApi<{
    message_id?: string;
    recipient_id?: string;
  }>(`${metaPageId}/messages`, {
    accessToken: metaPageAccessToken,
    method: 'POST',
    body: {
      recipient: { id: recipientId },
      messaging_type: 'RESPONSE',
      message: { text },
    },
  });

  if (result.error) {
    return {
      data: null,
      error: result.error,
    };
  }

  return {
    data: {
      externalMessageId: result.data?.message_id ?? null,
    },
    error: null,
  };
}

export async function sendMetaWhatsAppTextMessage(
  to: string,
  text: string
): Promise<MetaGraphApiResult<{ externalMessageId: string | null }>> {
  if (!isMetaWhatsappConfigured()) {
    return {
      data: null,
      error: new Error(
        'WhatsApp Cloud API is not configured. Add phone number id and access token.'
      ),
    };
  }

  const result = await requestMetaGraphApi<{
    messages?: Array<{ id?: string }>;
  }>(`${metaWhatsappPhoneNumberId}/messages`, {
    accessToken: metaWhatsappAccessToken,
    method: 'POST',
    body: {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: {
        body: text,
      },
    },
  });

  if (result.error) {
    return {
      data: null,
      error: result.error,
    };
  }

  return {
    data: {
      externalMessageId: result.data?.messages?.[0]?.id ?? null,
    },
    error: null,
  };
}
