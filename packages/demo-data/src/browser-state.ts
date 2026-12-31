import { z } from 'zod';
import { canConnect, canReadStudent, canReview, demoIdentities, goalSchema, mappingSchema, reviewSchema, roleSchema, validateRows, type Role } from '@guidebook/shared';
import { defaultMapping, sampleRows, students } from './fixtures';
import type { DemoStore } from './types';

export const STORAGE_KEY = 'guidebook-demo-v1';
const count = z.number().int().min(0).max(100000);
const overrideSchema = z.object({ difficulty: z.tuple([count, count, count]).nullable(), monthlyProblems: z.array(count).length(12) });
const savedSchema = z.object({
  version: z.literal(1), role: roleSchema.nullable(),
  reviews: z.array(reviewSchema.extend({ id: z.string().max(80), author: z.string().max(100), createdAt: z.iso.datetime() })).max(100),
  goals: z.partialRecord(z.enum(['coding', 'projects', 'interviews', 'academics']), z.boolean()),
  mapping: mappingSchema, sourceConnected: z.boolean(), sourceTab: z.enum(['Coding • Year III', 'Coding • All years']),
  lastSuccess: z.iso.datetime(),
  runs: z.array(z.object({ id: z.string().max(80), status: z.enum(['Failed', 'Published']), count, time: z.iso.datetime() })).max(25),
  overrides: z.record(z.string().regex(/^gb-\d{4}$/), overrideSchema).refine(v => Object.keys(v).length <= 960),
});
export interface BrowserState { version: 1; role: Role | null; store: DemoStore; }
export function freshState(): BrowserState {
  return { version: 1, role: null, store: { reviews: [], goals: { projects: true }, mapping: { ...defaultMapping }, sourceConnected: false, sourceTab: 'Coding • Year III', lastSuccess: '2026-12-31T05:00:00Z', runs: [], overrides: {} } };
}
export function serializeState(state: BrowserState): string {
  return JSON.stringify({ ...state.store, version: state.version, role: state.role });
}
export function restoreState(value: string): BrowserState {
  if (value.length > 300000) throw new Error('Demo storage is too large.');
  const saved = savedSchema.parse(JSON.parse(value));
  const state = freshState();
  const overrides: DemoStore['overrides'] = {};
  for (const [id, change] of Object.entries(saved.overrides)) {
    const student = students.find(s => s.id === id);
    if (!student || (change.difficulty && change.difficulty.reduce((a, b) => a + b, 0) !== change.monthlyProblems.reduce((a, b) => a + b, 0))) throw new Error('Invalid synthetic record.');
    overrides[id] = { ...student, ...change };
  }
  if (saved.reviews.some(r => !students.some(s => s.id === r.studentId && canReview(demoIdentities.mentor, s)))) throw new Error('Invalid fictional review.');
  state.role = saved.role;
  state.store = { reviews: saved.reviews, goals: saved.goals, mapping: saved.mapping, sourceConnected: saved.sourceConnected, sourceTab: saved.sourceTab, lastSuccess: saved.lastSuccess, runs: saved.runs, overrides };
  return state;
}
export function visibleStudents(state: BrowserState, role: Role) {
  return students.map(s => state.store.overrides[s.id] ?? s).filter(s => canReadStudent(demoIdentities[role], s));
}
const connectionInput = z.object({ action: z.enum(['connect', 'mapping', 'validate', 'sync']), validSample: z.boolean().default(false), tab: z.enum(['Coding • Year III', 'Coding • All years']).optional(), mapping: mappingSchema.optional() });
export function applyOperation(current: BrowserState, url: string, input: unknown): { state: BrowserState; status: number; data: unknown } {
  const state = structuredClone(current);
  const ok = (data: unknown, status = 200) => ({ state, status, data });
  const fail = (status: number, message: string) => ({ state: current, status, data: { error: { message } } });
  if (url === '/api/demo/session') { const parsed = z.object({ role: roleSchema }).safeParse(input); if (!parsed.success) return fail(422, 'Choose a demo role.'); state.role = parsed.data.role; return ok({ redirect: `/${state.role}/` }); }
  if (url === '/api/logout') { state.role = null; return ok({ ok: true }); }
  if (!state.role) return fail(401, 'Choose a demo role first.');
  const identity = demoIdentities[state.role];
  if (url === '/api/goals') {
    const parsed = goalSchema.safeParse(input); if (!parsed.success) return fail(422, 'Choose a valid goal.');
    if (state.role !== 'student' || parsed.data.studentId !== identity.studentId) return fail(403, 'Only the selected student’s goals can be updated.');
    state.store.goals[parsed.data.goalId] = parsed.data.complete; return ok({ ok: true });
  }
  if (url === '/api/reviews') {
    const parsed = reviewSchema.safeParse(input); if (!parsed.success) return fail(422, 'Provide a note and valid next review date.');
    const student = students.find(s => s.id === parsed.data.studentId);
    if (!student || !canReview(identity, student)) return fail(403, 'Only the assigned fictional mentor can review this student.');
    if (state.store.reviews.length >= 100) return fail(429, 'Reset the demo to add more reviews.');
    const review = { ...parsed.data, id: crypto.randomUUID(), author: identity.name, createdAt: new Date().toISOString() }; state.store.reviews.unshift(review); return ok({ review }, 201);
  }
  if (url !== '/api/connections') return fail(404, 'This action is unavailable in the static demo.');
  if (!canConnect(identity)) return fail(403, 'Only the fictional connection administrator can use this action.');
  const parsed = connectionInput.safeParse(input); if (!parsed.success) return fail(422, 'Choose valid, distinct column mappings.');
  const data = parsed.data, store = state.store;
  if (data.action === 'connect') { store.sourceConnected = true; store.sourceTab = data.tab ?? store.sourceTab; return ok({ connected: true }); }
  if (!store.sourceConnected) return fail(409, 'Connect the fictional workbook first.');
  if (data.mapping) store.mapping = data.mapping; if (data.tab) store.sourceTab = data.tab;
  if (data.action === 'mapping') return ok({ mapping: store.mapping });
  const validation = validateRows(sampleRows(data.validSample), store.mapping);
  if (data.action === 'validate') return ok(validation);
  const run = { id: crypto.randomUUID(), status: validation.invalid ? 'Failed' : 'Published', count: validation.valid, time: new Date().toISOString() };
  if (validation.invalid) { store.runs = [run, ...store.runs].slice(0, 25); return ok({ ...validation, preserved: true, lastSuccess: store.lastSuccess }, 422); }
  const next = { ...store.overrides };
  for (const row of validation.records) {
    const student = visibleStudents(state, state.role).find(s => s.registerNumber === row.registerNumber);
    if (!student) return fail(422, 'Source row does not match a fictional record.');
    const difficulty: [number, number, number] | null = row.easy === null || row.medium === null || row.hard === null ? null : [row.easy, row.medium, row.hard];
    const total = difficulty?.reduce((a, b) => a + b, 0), previous = student.monthlyProblems.slice(0, 11).reduce((a, b) => a + b, 0);
    if (total != null && total < previous) return fail(422, 'Current total conflicts with prior observations.');
    next[student.id] = { ...student, difficulty, monthlyProblems: [...student.monthlyProblems.slice(0, 11), total == null ? 0 : total - previous] };
  }
  store.overrides = next; store.lastSuccess = run.time; store.runs = [run, ...store.runs].slice(0, 25);
  return ok({ ...validation, preserved: false, lastSuccess: store.lastSuccess });
}
