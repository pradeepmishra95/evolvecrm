const readEnv = (key: string) => process.env[key]?.trim() ?? '';

export const firebaseProjectId =
  readEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID') || readEnv('FIREBASE_PROJECT_ID');
export const firebaseStorageBucket = readEnv(
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'
);

export const firebaseAdminProjectId =
  readEnv('FIREBASE_PROJECT_ID') || firebaseProjectId;
export const firebaseAdminClientEmail = readEnv('FIREBASE_CLIENT_EMAIL');
export const firebaseAdminPrivateKey = readEnv('FIREBASE_PRIVATE_KEY').replace(
  /\\n/g,
  '\n'
);

// Most dashboard modules still use local mock data until each collection is wired.
export const isFirebaseDataSyncEnabled = () =>
  readEnv('NEXT_PUBLIC_FIREBASE_DATA_SYNC') === 'true';

export const isFirebaseConfigured = () => Boolean(firebaseProjectId);

export const isFirebaseServerConfigured = () =>
  Boolean(
    firebaseAdminProjectId &&
      firebaseAdminClientEmail &&
      firebaseAdminPrivateKey
  );
