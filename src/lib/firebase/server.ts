import 'server-only';

import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import {
  firebaseAdminClientEmail,
  firebaseAdminPrivateKey,
  firebaseAdminProjectId,
  isFirebaseServerConfigured,
} from '@/lib/firebase/config';

export function getFirebaseServerClient(): Firestore | null {
  if (!isFirebaseServerConfigured()) {
    return null;
  }

  const existingApp = getApps()[0];
  const app =
    existingApp ??
    initializeApp({
      credential: cert({
        projectId: firebaseAdminProjectId,
        clientEmail: firebaseAdminClientEmail,
        privateKey: firebaseAdminPrivateKey,
      }),
    });

  const firestore = getFirestore(app);

  if (!existingApp) {
    firestore.settings({ ignoreUndefinedProperties: true });
  }

  return firestore;
}
