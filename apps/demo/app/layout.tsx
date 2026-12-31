import type { Metadata } from 'next';
import '@fontsource-variable/outfit';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '../../web/app/globals.css';
import './demo.css';
import { DemoProvider } from '@demo/lib/provider';
export const metadata: Metadata = { title: 'Guidebook demo · Fieldnotes', description: 'Explore fictional student development and mentoring records. Public demonstration only.', robots: { index: false, follow: false }, icons: { icon: '/brand/guidebook-icon.svg' } };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en"><body><DemoProvider>{children}</DemoProvider></body></html>; }
