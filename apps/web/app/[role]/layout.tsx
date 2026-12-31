import { notFound, redirect } from 'next/navigation';
import { roleSchema } from '@guidebook/shared';
import { requireSession } from '@/lib/server/session';
import { AppShell } from '@/components/shell';
export default async function Layout({ params, children }: { params: Promise<{ role: string }>; children: React.ReactNode }) {
  const { role } = await params; if (!roleSchema.safeParse(role).success) notFound();
  const session = await requireSession(); if (session.identity.role !== role) redirect(`/${session.identity.role}`);
  return <AppShell identity={session.identity} demo={session.mode !== 'firebase'}>{children}</AppShell>;
}
