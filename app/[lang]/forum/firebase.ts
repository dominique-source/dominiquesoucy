"use client";
import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_SPORT2052_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_SPORT2052_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_SPORT2052_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_SPORT2052_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_SPORT2052_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_SPORT2052_FIREBASE_APP_ID,
};

export function getSport2052Firebase() {
  if (typeof window === "undefined") throw new Error("SPORT 2052 Firebase is browser-only");
  if (Object.values(config).some(value => !value) || config.projectId !== "sport-2052") {
    throw new Error("SPORT 2052 Firebase configuration missing or invalid");
  }
  const app = getApps().find(app => app.name === "sport-2052") ?? initializeApp(config, "sport-2052");
  return { app, auth: getAuth(app), db: getFirestore(app) };
}
