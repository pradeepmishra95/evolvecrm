import 'server-only';

const readEnv = (key: string) => process.env[key]?.trim() ?? '';

export const metaGraphApiVersion = readEnv('META_GRAPH_API_VERSION') || 'v23.0';
export const metaAppId = readEnv('META_APP_ID');
export const metaAppSecret = readEnv('META_APP_SECRET');

export const metaPageId = readEnv('META_PAGE_ID');
export const metaPageAccessToken = readEnv('META_PAGE_ACCESS_TOKEN');
export const metaInstagramBusinessAccountId = readEnv(
  'META_INSTAGRAM_BUSINESS_ACCOUNT_ID'
);
export const metaPageWebhookVerifyToken = readEnv(
  'META_PAGE_WEBHOOK_VERIFY_TOKEN'
);

export const metaWhatsappAccessToken = readEnv('META_WHATSAPP_ACCESS_TOKEN');
export const metaWhatsappPhoneNumberId = readEnv('META_WHATSAPP_PHONE_NUMBER_ID');
export const metaWhatsappBusinessAccountId = readEnv(
  'META_WHATSAPP_BUSINESS_ACCOUNT_ID'
);
export const metaWhatsappWebhookVerifyToken = readEnv(
  'META_WHATSAPP_WEBHOOK_VERIFY_TOKEN'
);

export const hasMetaAppSecret = () => Boolean(metaAppSecret);

export const isMetaPageMessagingConfigured = () =>
  Boolean(metaPageId && metaPageAccessToken);

export const isMetaLeadgenConfigured = isMetaPageMessagingConfigured;

export const isMetaPageWebhookConfigured = () =>
  Boolean(metaPageWebhookVerifyToken);

export const isMetaWhatsappConfigured = () =>
  Boolean(metaWhatsappAccessToken && metaWhatsappPhoneNumberId);

export const isMetaWhatsappWebhookConfigured = () =>
  Boolean(metaWhatsappWebhookVerifyToken);

export const getMetaGraphApiBaseUrl = () =>
  `https://graph.facebook.com/${metaGraphApiVersion}`;
