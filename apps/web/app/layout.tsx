import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Guidebook · Fieldnotes', description: 'Student development and mentoring · KSRCE CSE', icons: { icon: '/brand/guidebook-icon.svg' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
