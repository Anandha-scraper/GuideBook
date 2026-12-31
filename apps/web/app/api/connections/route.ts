import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { canConnect, mappingSchema, validateRows } from '@guidebook/shared';
import { authenticated, body, json, failure, ApiError } from '@/lib/server/http';
import { getStore, scopedStudents } from '@/lib/server/store';
import { sampleRows, sourceColumns } from '@/lib/server/fixtures';
const input = z.object({ action: z.enum(['connect', 'mapping', 'validate', 'sync']), validSample: z.boolean().default(false), tab: z.enum(['Coding • Year III', 'Coding • All years']).optional(), mapping: mappingSchema.optional() });
export async function GET() { try { const session = await authenticated(); if (session.mode === 'firebase') throw new ApiError(403, 'POLICY_APPROVAL_REQUIRED', 'Real writes and source connection require department policy approval.'); if (!canConnect(session.identity)) throw new ApiError(403, 'FORBIDDEN', 'Connection administration requires a separate grant.'); const state = getStore(session); return json({ connected: state.sourceConnected, tab: state.sourceTab, mapping: state.mapping, lastSuccess: state.lastSuccess, runs: state.runs, columns: sourceColumns }); } catch (error) { return failure(error); } }
export async function POST(request: Request) {
  try {
    const session = await authenticated(); if (session.mode === 'firebase') throw new ApiError(403, 'POLICY_APPROVAL_REQUIRED', 'Real writes and source connection require department policy approval.'); if (!canConnect(session.identity)) throw new ApiError(403, 'FORBIDDEN', 'Connection administration requires a separate grant.');
    const parsed = input.safeParse(await body(request)); if (!parsed.success) throw new ApiError(422, 'INVALID_MAPPING', 'Choose a valid action and distinct column mappings.');
    const data = parsed.data, state = getStore(session);
    if (data.action === 'connect') { state.sourceConnected = true; state.sourceTab = data.tab ?? state.sourceTab; return json({ connected: true, tab: state.sourceTab }); }
    if (!state.sourceConnected) throw new ApiError(409, 'NOT_CONNECTED', 'Connect the fictional workbook first.');
    if (data.mapping) state.mapping = data.mapping;
    if (data.tab) state.sourceTab = data.tab;
    if (data.action === 'mapping') return json({ mapping: state.mapping });
    const validation = validateRows(sampleRows(data.validSample), state.mapping);
    if (data.action === 'validate') return json(validation);
    const run = { id: randomUUID(), status: validation.invalid ? 'Failed' : 'Published', count: validation.valid, time: new Date().toISOString() };
    if (validation.invalid) { state.runs.unshift(run); return json({ ...validation, run, preserved: true, lastSuccess: state.lastSuccess }, 422); }
    // Stage all changes before publishing one pointer. Demo state is isolated per local session.
    const next = { ...state.overrides }; const available = scopedStudents(session);
    for (const row of validation.records) {
      const student = available.find(s => s.registerNumber === row.registerNumber); if (!student) throw new ApiError(422, 'UNKNOWN_REGISTER', 'Source rows must match known department records.');
      const difficulty: [number, number, number] | null = row.easy === null || row.medium === null || row.hard === null ? null : [row.easy, row.medium, row.hard];
      const total = difficulty?.reduce((a, b) => a + b, 0); const previous = student.monthlyProblems.slice(0, 11).reduce((a, b) => a + b, 0);
      if (total != null && total < previous) throw new ApiError(422, 'HISTORY_CONFLICT', 'Current solved total conflicts with prior observations; review the source.');
      next[student.id] = { ...student, difficulty, monthlyProblems: [...student.monthlyProblems.slice(0, 11), total == null ? 0 : total - previous] };
    }
    state.overrides = next; state.lastSuccess = run.time; state.runs.unshift(run); state.runs = state.runs.slice(0, 25);
    return json({ ...validation, run, preserved: false, lastSuccess: state.lastSuccess });
  } catch (error) { return failure(error); }
}
