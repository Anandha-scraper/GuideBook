'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { demoIdentities, type Role } from '@guidebook/shared';
import { sourceColumns, visibleStudents } from '@guidebook/demo-data';
import { AppShell } from '@/components/shell';
import { Dashboard } from '@/components/dashboard';
import { useDemo } from './provider';

export function Workspace({ role, route }: { role: Role; route: string }) {
  const { state, epoch } = useDemo(); const router = useRouter(); const params = useSearchParams();
  useEffect(() => { if (state && state.role !== role) router.replace('/login/'); }, [state, role, router]);
  if (!state || state.role !== role) return <main className="demo-loading"><p>Opening your demo workspace…</p><Link href="/login/">Choose a fictional role</Link></main>;
  const students = visibleStudents(state, role), id = params.get('student');
  const detail = id && ['mentees', 'students'].includes(route);
  return <AppShell identity={demoIdentities[role]}>{detail && !students.some(s => s.id === id) ? <><h1>Record unavailable</h1><p>This fictional record is outside the selected role’s scope.</p><Link href={`/${role}/${route}/`}>Back to students</Link></> : <Dashboard key={`${role}/${route}/${id ?? ''}/${epoch}`} identity={demoIdentities[role]} students={students} path={detail ? [route, id] : route ? [route] : []} state={state.store} columns={sourceColumns}/>}</AppShell>;
}
