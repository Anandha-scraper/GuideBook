import { notFound, redirect } from 'next/navigation';
import { roleSchema } from '@guidebook/shared';
import { requireSession } from '@/lib/server/session';
import { scopedStudents, getStore } from '@/lib/server/store';
import { sourceColumns } from '@/lib/server/fixtures';
import { LiveWorkspace } from '@/components/live-workspace';
import { Dashboard } from '@/components/dashboard';
const allowed = {
  student: ['', 'academics', 'coding', 'github', 'projects', 'certifications', 'activities', 'feedback', 'goals'],
  mentor: ['', 'mentees', 'development', 'reviews', 'evidence', 'sources'],
  hod: ['', 'students', 'development', 'academics', 'coding', 'github', 'projects', 'placement', 'activities', 'reviews', 'reports', 'connections'],
};
export default async function Page({ params }: { params: Promise<{ role: string; path?: string[] }> }) {
  const { role, path = [] } = await params; const parsed = roleSchema.safeParse(role); if (!parsed.success) notFound();
  const session = await requireSession(); if (session.identity.role !== role) redirect(`/${session.identity.role}`);
  if (!allowed[parsed.data].includes(path[0] ?? '') || path.length > 2) notFound();
  if (session.mode === 'firebase') return <LiveWorkspace identity={session.identity} path={path}/>;
  const students = scopedStudents(session);
  if (path.length > 1 && (!['students', 'mentees'].includes(path[0]) || !students.some(s => s.id === path[1]))) notFound();
  const { goals, reviews, sourceConnected, sourceTab, mapping, lastSuccess, runs } = getStore(session);
  return <Dashboard key={path.join('/')} identity={session.identity} students={students} path={path} state={{ goals, reviews, sourceConnected, sourceTab, mapping, lastSuccess, runs }} columns={sourceColumns}/>;
}
