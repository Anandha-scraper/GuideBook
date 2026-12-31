'use client';
import { useUIRuntime } from './runtime';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { House, GraduationCap, CodeXml, GitBranch as Github, Layers, MessageCircle, Users, Sprout, ClipboardCheck, Database, FileText, Award, CalendarDays, Flag, LogOut, Menu, X, ShieldCheck, ChevronRight } from 'lucide-react';
import type { Identity, Role } from '@guidebook/shared';
const navigation = {
  student: [{ slug: '', label: 'Overview', icon: House }, { slug: 'academics', label: 'Academics', icon: GraduationCap }, { slug: 'coding', label: 'Coding', icon: CodeXml }, { slug: 'github', label: 'GitHub', icon: Github }, { slug: 'projects', label: 'Projects', icon: Layers }, { slug: 'feedback', label: 'Mentor feedback', icon: MessageCircle }, { slug: 'goals', label: 'My goals', icon: Flag }, { slug: 'certifications', label: 'Certifications', icon: Award }, { slug: 'activities', label: 'Activities', icon: CalendarDays }],
  mentor: [{ slug: '', label: 'Overview', icon: House }, { slug: 'mentees', label: 'My mentees', icon: Users }, { slug: 'development', label: 'Development', icon: Sprout }, { slug: 'reviews', label: 'Reviews', icon: ClipboardCheck }, { slug: 'evidence', label: 'Evidence', icon: FileText }, { slug: 'sources', label: 'Sources', icon: Database }],
  hod: [{ slug: '', label: 'Overview', icon: House }, { slug: 'students', label: 'Students', icon: Users }, { slug: 'development', label: 'Development', icon: Sprout }, { slug: 'reviews', label: 'Mentor reviews', icon: ClipboardCheck }, { slug: 'connections', label: 'Data connections', icon: Database }, { slug: 'academics', label: 'Academics', icon: GraduationCap }, { slug: 'coding', label: 'Coding', icon: CodeXml }, { slug: 'github', label: 'GitHub', icon: Github }, { slug: 'projects', label: 'Projects', icon: Layers }, { slug: 'placement', label: 'Placement', icon: Award }, { slug: 'activities', label: 'Activities', icon: CalendarDays }, { slug: 'reports', label: 'Reports', icon: FileText }],
};
export const roleLabels: Record<Role, string> = { student: 'Student', mentor: 'Faculty / Mentor', hod: 'Head of department' };
export function AppShell({ identity, children, demo = true }: { identity: Identity; children: React.ReactNode; demo?: boolean }) {
  const runtime = useUIRuntime();
  const path = usePathname().replace(/\/$/, ''); const router = useRouter(); const [open, setOpen] = useState(false);
  const links = navigation[identity.role];
  const active = (slug: string) => slug ? path.startsWith(`/${identity.role}/${slug}`) : path === `/${identity.role}`;
  function navContent(mobile = false) { return <nav aria-label={mobile ? 'All destinations' : 'Workspace'} className={mobile ? 'drawer-nav' : 'side-nav'}>{links.map(({ slug, label, icon: Icon }, index) => <Link key={slug} href={`/${identity.role}${slug ? '/' + slug : ''}`} onClick={() => setOpen(false)} aria-current={active(slug) ? 'page' : undefined} className={`nav-tile tone-${index % 4} ${active(slug) ? 'active' : ''}`}><Icon size={21} aria-hidden="true"/><span>{label}</span></Link>)}</nav>; }
  async function logout() { await runtime.request('/api/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); router.push('/login'); runtime.refresh(); }
  const mobilePrimary = identity.role === 'student' ? [links[0], links[2], links[4]] : [links[0], links[1], links[3]];
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className="sidebar">
      <Link href={`/${identity.role}`} className="brand"><img src="/brand/guidebook-logo.svg" alt="Guidebook" width="182" height="43"/></Link>
      <div className="fieldnotes"><strong>FIELDNOTES</strong><span>KSRCE CSE</span><p>Student development<br/>and mentoring</p></div>
      {navContent()}
      <div className="sidebar-bottom"><span className="role-pill">{roleLabels[identity.role]}</span><div className="profile"><span className="avatar">{identity.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span><div><strong>{identity.name}</strong><span>{identity.role === 'student' ? demo ? 'Year III · Section A' : 'Student record access' : 'CSE · Department'}</span></div></div><button className="text-button signout" onClick={logout}><LogOut size={16}/>{demo ? 'Switch demo role' : 'Sign out'}</button></div>
    </aside>
    <div className="workspace">
      <header className="mobile-header"><Link href={`/${identity.role}`}><img src="/brand/guidebook-logo.svg" alt="Guidebook" width="168" height="40"/></Link><button className="icon-button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu/></button></header>
      <div className="workspace-topline"><span>FIELDNOTES <span className="topline-divider">/</span> KSRCE CSE</span><span className="demo-indicator"><span/>{demo ? 'Demo data' : 'Department records'} <span className="topline-divider">·</span> {demo ? 'December 2026' : 'Read-only access'}</span></div>
      <main id="main-content" className="main-content">{children}</main>
      <footer className="workspace-footer"><span><ShieldCheck size={14}/> {roleLabels[identity.role]} access · {demo ? 'Synthetic records only' : 'Provisioned account'}</span><span>Made for the next step.</span></footer>
    </div>
    <nav className="bottom-nav" aria-label="Main destinations">{mobilePrimary.map(({ slug, label, icon: Icon }) => <Link key={slug} href={`/${identity.role}${slug ? '/' + slug : ''}`} aria-current={active(slug) ? 'page' : undefined}><Icon size={21}/><span>{label === 'My mentees' ? 'Mentees' : label === 'Mentor reviews' ? 'Reviews' : label}</span></Link>)}<button onClick={() => setOpen(true)} aria-label="More destinations"><Menu size={21}/><span>More</span></button></nav>
    <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal><Dialog.Overlay className="dialog-overlay"/><Dialog.Content className="nav-drawer"><div className="drawer-title"><Dialog.Title>Explore Guidebook</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close navigation"><X/></Dialog.Close></div><Dialog.Description className="muted small">{roleLabels[identity.role]} workspace · {demo ? 'Demo data' : 'Department records'}</Dialog.Description>{navContent(true)}<button className="button secondary" onClick={logout}><LogOut size={17}/>{demo ? 'Switch demo role' : 'Sign out'}<ChevronRight size={17}/></button></Dialog.Content></Dialog.Portal></Dialog.Root>
  </div>;
}
