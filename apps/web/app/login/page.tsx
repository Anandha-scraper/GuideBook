import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login';
import { getSession, isDemoMode } from '@/lib/server/session';
export default async function Login() { const session = await getSession(); if (session) redirect(`/${session.identity.role}`); const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, projectId = process.env.FIREBASE_PROJECT_ID; const firebaseClient = !isDemoMode() && apiKey && authDomain && projectId ? { apiKey, authDomain, projectId, authEmulator: process.env.NODE_ENV !== 'production' && process.env.FIREBASE_AUTH_EMULATOR_HOST === '127.0.0.1:9099' } : null; return <LoginForm demo={isDemoMode()} firebaseClient={firebaseClient}/>; }
