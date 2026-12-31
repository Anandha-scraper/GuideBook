'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { applyOperation, freshState, restoreState, serializeState, STORAGE_KEY, type BrowserState } from '@guidebook/demo-data';
import { RuntimeContext } from '@/components/runtime';

const DemoContext = createContext<{ state: BrowserState | null; reset: () => void; epoch: number }>({ state: null, reset: () => {}, epoch: 0 });
export function useDemo() { return useContext(DemoContext); }
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<BrowserState | null>(null), [warning, setWarning] = useState(''), [epoch, setEpoch] = useState(0);
  useEffect(() => {
    function read() {
      let value = freshState();
      try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) value = restoreState(saved); setWarning(''); }
      catch { setWarning('Saved demo data could not be read. A fresh workspace is open. Reset demo to clear the saved data.'); }
      setState(value);
    }
    read(); window.addEventListener('storage', read); return () => window.removeEventListener('storage', read);
  }, []);
  function commit(next: BrowserState) {
    try { localStorage.setItem(STORAGE_KEY, serializeState(next)); setWarning(''); }
    catch { setWarning('Browser storage is unavailable or full. Changes work for this visit but may not survive a reload.'); }
    setState(next);
  }
  function reset() { const next = freshState(); next.role = state?.role ?? null; commit(next); setEpoch(v => v + 1); }
  const request: typeof fetch = async (url, options) => {
    if (!state || typeof url !== 'string' || options?.method !== 'POST' || typeof options.body !== 'string' || options.body.length > 10000) return Response.json({ error: { message: 'Unsupported demo action.' } }, { status: 400 });
    try { const result = applyOperation(state, url, JSON.parse(options.body)); if (result.state !== state) commit(result.state); return Response.json(result.data, { status: result.status }); }
    catch { return Response.json({ error: { message: 'The demo action could not complete. Previous records are preserved.' } }, { status: 422 }); }
  };
  return <DemoContext.Provider value={{ state, reset, epoch }}><RuntimeContext.Provider value={{ browserDemo: true, request, refresh: () => {}, navigate: url => router.push(url), studentHref: (role, id) => `/${role}/${role === 'mentor' ? 'mentees' : 'students'}/?student=${encodeURIComponent(id)}` }}>
    <div className="public-demo-bar"><span>Public demo · Fictional records · Saves only in this browser</span><button onClick={reset} type="button">Reset demo</button></div>
    {warning && <div className="notice error demo-storage-warning" role="alert">{warning}</div>}{children}
    <div className="demo-version">Demo release {process.env.NEXT_PUBLIC_DEMO_COMMIT ?? 'local'}</div>
  </RuntimeContext.Provider></DemoContext.Provider>;
}
