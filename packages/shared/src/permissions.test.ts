import { describe, expect, it } from 'vitest';
import { canReadStudent, canConnect, canReview, demoIdentities, type Student } from './index';
const own = { id: 'gb-0481', department: 'cse', mentorUid: 'demo-mentor' } as Student;
describe('role scope', () => {
  it('restricts a student to their own record', () => { expect(canReadStudent(demoIdentities.student, own)).toBe(true); expect(canReadStudent(demoIdentities.student, { ...own, id: 'gb-0482' })).toBe(false); });
  it('revokes mentor access when the assignment changes', () => { expect(canReview(demoIdentities.mentor, own)).toBe(true); expect(canReview(demoIdentities.mentor, { ...own, mentorUid: 'other' })).toBe(false); });
  it('never permits cross-department access', () => { for (const identity of Object.values(demoIdentities)) expect(canReadStudent(identity, { ...own, department: 'ece' })).toBe(false); });
  it('requires the separate connection admin grant', () => { expect(canConnect(demoIdentities.hod)).toBe(true); expect(canConnect({ ...demoIdentities.hod, connectionAdmin: false })).toBe(false); expect(canConnect(demoIdentities.mentor)).toBe(false); });
});
