// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Fetched from .env file
const firebaseConfig = {
  apiKey: Process.env.API_KEY,
  authDomain: Process.env.Auth_Domain,
  projectId: Process.env.Project_ID,
  storageBucket: Process.env.Storage_Bucket,
  messagingSenderId: Process.env.Messaging_Sender_Id,
  databaseURL: Process.env.Database_URL,
  appId: Process.env.App_Id
};

// Initialize Firebase only if it hasn't been initialized already
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}
const auth = getAuth(app);
const database = getDatabase(app);

export { auth, database };
