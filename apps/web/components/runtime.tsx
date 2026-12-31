'use client';
import { createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';
import type { Role } from '@guidebook/shared';

export interface UIRuntime {
  browserDemo: boolean;
  request: typeof fetch;
  refresh: () => void;
  navigate: (url: string) => void;
  studentHref: (role: Role, id: string) => string;
}
export const RuntimeContext = createContext<UIRuntime | null>(null);
export function useUIRuntime(): UIRuntime {
  const runtime = useContext(RuntimeContext);
  const router = useRouter();
  return runtime ?? {
    browserDemo: false,
    request: (...args) => fetch(...args),
    refresh: () => router.refresh(),
    navigate: url => window.location.assign(url),
    studentHref: (role, id) => `/${role}/${role === 'mentor' ? 'mentees' : 'students'}/${id}`,
  };
}
