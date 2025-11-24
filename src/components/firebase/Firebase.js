import { initializeApp, getApps } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import firebaseConfig from '../../../FirebaseConfig';

let firebaseApp;

if (!getApps().length) {
  firebaseApp = initializeApp(firebaseConfig);
  console.log("connected firebase");
} else {
  firebaseApp = getApps()[0];
  console.log("Not connected firebase");
}

export const database = getDatabase(firebaseApp);
