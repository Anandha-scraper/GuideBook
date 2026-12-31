import type { Metadata } from 'next';
import '@fontsource-variable/outfit';
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
export const metadata: Metadata = { title: 'Guidebook · Fieldnotes', description: 'Student development and mentoring · KSRCE CSE', icons: { icon: '/brand/guidebook-icon.svg' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
