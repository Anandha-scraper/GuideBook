import { Suspense } from 'react';
import { Workspace } from '@demo/lib/workspace';
export default function Page() { return <Suspense fallback={<main className="demo-loading">Opening Guidebook…</main>}><Workspace role="student" route="certifications"/></Suspense>; }
