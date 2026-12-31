import { describe, expect, it } from 'vitest';
import { applyOperation, freshState, restoreState, serializeState, visibleStudents } from './browser-state';
import { defaultMapping } from './fixtures';
describe('public synthetic browser workspace', () => {
  it('persists notes across persona switches and preserves scoped views', () => {
    let state = applyOperation(freshState(), '/api/demo/session', { role: 'mentor' }).state;
    expect(visibleStudents(state, 'mentor')).toHaveLength(24);
    expect(applyOperation(state, '/api/reviews', { studentId: 'gb-0001', note: 'Share your project.', dueDate: '2027-01-12', action: 'review' }).status).toBe(403);
    state = applyOperation(state, '/api/reviews', { studentId: 'gb-0481', note: 'Share your project.', dueDate: '2027-01-12', action: 'review' }).state;
    state = applyOperation(state, '/api/demo/session', { role: 'student' }).state;
    const restored = restoreState(serializeState(state));
    expect(visibleStudents(restored, 'student').map(s => s.id)).toEqual(['gb-0481']);
    expect(restored.store.reviews[0].note).toBe('Share your project.');
  });
  it('rejects unknown operations and unauthorized goals/connections without mutation', () => {
    const state = applyOperation(freshState(), '/api/demo/session', { role: 'mentor' }).state;
    for (const [url, body, status] of [
      ['/api/session', {}, 404], ['/api/goals', { studentId: 'gb-0481', goalId: 'coding', complete: true }, 403], ['/api/connections', { action: 'connect' }, 403],
    ] as const) { const result = applyOperation(state, url, body); expect(result.status).toBe(status); expect(result.state).toBe(state); }
  });
  it('publishes valid imports atomically, retains the last good dataset after failure, and restores overrides', () => {
    let state = applyOperation(freshState(), '/api/demo/session', { role: 'hod' }).state;
    state = applyOperation(state, '/api/connections', { action: 'connect' }).state;
    state = applyOperation(state, '/api/connections', { action: 'sync', validSample: true, mapping: defaultMapping }).state;
    expect(state.store.overrides['gb-0481'].difficulty).toEqual([90, 48, 14]);
    const failed = applyOperation(state, '/api/connections', { action: 'sync', validSample: false });
    expect(failed.status).toBe(422); expect(failed.state.store.overrides).toEqual(state.store.overrides); expect(failed.state.store.lastSuccess).toBe(state.store.lastSuccess);
    expect(restoreState(serializeState(failed.state)).store.overrides).toEqual(state.store.overrides);
  });
  it('rejects malformed, oversized, unscoped and incompatible saved records', () => {
    expect(() => restoreState('{')).toThrow(); expect(() => restoreState('x'.repeat(300001))).toThrow();
    const saved = JSON.parse(serializeState(freshState()));
    expect(() => restoreState(JSON.stringify({ ...saved, version: 2 }))).toThrow();
    expect(() => restoreState(JSON.stringify({ ...saved, overrides: { 'gb-9999': { difficulty: null, monthlyProblems: Array(12).fill(0) } } }))).toThrow();
  });
});
