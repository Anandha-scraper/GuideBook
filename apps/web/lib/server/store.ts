import 'server-only';
import { canReadStudent } from '@guidebook/shared';
import { students, defaultMapping } from './fixtures';
import type { Session } from './session';
import type { DemoStore } from '@guidebook/demo-data';
export type { DemoStore, Review } from '@guidebook/demo-data';
const globalStore = globalThis as unknown as { guidebookStores?: Map<string, DemoStore> };
const stores: Map<string, DemoStore> = globalStore.guidebookStores ??= new Map<string, DemoStore>();
export function getStore(session: Session) {
  let state = stores.get(session.id);
  if (!state) { state = { reviews: [], goals: { projects: true }, mapping: { ...defaultMapping }, sourceConnected: false, sourceTab: 'Coding • Year III', lastSuccess: '2026-12-31T05:00:00Z', runs: [], overrides: {} }; if (stores.size > 500) stores.delete(stores.keys().next().value!); stores.set(session.id, state); }
  return state;
}
export function scopedStudents(session: Session) {
  const overrides = getStore(session).overrides;
  return students.map(s => overrides[s.id] ?? s).filter(s => canReadStudent(session.identity, s));
}
export function resetStore(session: Session) { stores.delete(session.id); }
