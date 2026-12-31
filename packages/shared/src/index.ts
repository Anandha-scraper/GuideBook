import { z } from 'zod';

export const roles = ['student', 'mentor', 'hod'] as const;
export type Role = typeof roles[number];
export const roleSchema = z.enum(roles);
export type AcademicStatus = 'On track' | 'At risk' | 'Not assessed';
export type Verification = 'Verified' | 'Pending review' | 'No record';
export interface Identity { uid: string; role: Role; department: string; name: string; studentId?: string; connectionAdmin: boolean; }
export interface Student {
  id: string; name: string; registerNumber: string; department: string; year: number; section: string;
  mentorUid: string; mentor: string; academicStatus: AcademicStatus; cgpa: number | null;
  codingLevel: string | null; monthlyProblems: number[]; difficulty: [number, number, number] | null;
  verification: Verification; nextReview: string; supportReason: string | null; projectsCompleted: number;
  mockInterviews: number; lastActivity: string | null;
}
export interface DayActivity { date: string; count: number | null; }
export const REPORTING_DATE = '2026-12-31';
export const TIMEZONE = 'Asia/Kolkata';
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DEMO_STUDENT_ID = 'gb-0481';
export const demoIdentities: Record<Role, Identity> = {
  student: { uid: 'demo-student', role: 'student', name: 'Student A', studentId: DEMO_STUDENT_ID, department: 'cse', connectionAdmin: false },
  mentor: { uid: 'demo-mentor', role: 'mentor', name: 'Dr. N. Arun', department: 'cse', connectionAdmin: false },
  hod: { uid: 'demo-hod', role: 'hod', name: 'HoD, CSE', department: 'cse', connectionAdmin: true },
};
export function canReadStudent(identity: Identity, student: Student): boolean {
  if (identity.department !== student.department) return false;
  if (identity.role === 'student') return identity.studentId === student.id;
  if (identity.role === 'mentor') return student.mentorUid === identity.uid;
  return identity.role === 'hod';
}
export function canReview(identity: Identity, student: Student): boolean { return identity.role === 'mentor' && canReadStudent(identity, student); }
export function canConnect(identity: Identity): boolean { return identity.role === 'hod' && identity.connectionAdmin; }
export function solvedAt(student: Student, month: number): number | null {
  return student.difficulty === null ? null : student.monthlyProblems.slice(0, month + 1).reduce((a, b) => a + b, 0);
}
export function difficultyAt(student: Student, month: number): [number, number, number] | null {
  const total = solvedAt(student, month);
  if (total === null || !student.difficulty) return null;
  const full = student.difficulty.reduce((a, b) => a + b, 0);
  if (!full) return [0, 0, 0];
  const easy = Math.floor(total * student.difficulty[0] / full);
  const medium = Math.floor(total * student.difficulty[1] / full);
  return [easy, medium, total - easy - medium];
}
export function cohortMetrics(students: Student[], month: number) {
  const known = students.filter(s => s.difficulty !== null);
  const difficulty = known.reduce<[number, number, number]>((a, s) => { const d = difficultyAt(s, month)!; return [a[0] + d[0], a[1] + d[1], a[2] + d[2]]; }, [0, 0, 0]);
  const monthly = MONTHS.slice(0, month + 1).map((_, m) => known.reduce((n, s) => n + s.monthlyProblems[m], 0));
  const participating = students.filter(s => participates(s, month)).length;
  return { count: students.length, covered: known.length, coverage: students.length ? known.length / students.length * 100 : null, difficulty, total: difficulty.reduce((a, b) => a + b, 0), monthly, participating, participation: students.length ? participating / students.length * 100 : null, atRisk: students.filter(s => s.academicStatus === 'At risk').length, notAssessed: students.filter(s => s.academicStatus === 'Not assessed').length };
}
export function participates(student: Student, month: number) { return student.difficulty !== null && (Number(student.id.slice(3)) + month) % 7 < 5; }
const nextDay = (date: string, offset: number) => new Date(Date.parse(date + 'T00:00:00Z') + offset * 86400000).toISOString().slice(0, 10);
export function contributionStats(days: DayActivity[], today: string) {
  const records = new Map(days.filter(d => d.date <= today).map(d => [d.date, d.count]));
  let longest = 0, run = 0, prev: string | undefined;
  for (const date of [...records.keys()].sort()) {
    const count = records.get(date);
    run = count != null && count > 0 ? (prev === nextDay(date, -1) ? run : 0) + 1 : 0;
    longest = Math.max(longest, run); prev = date;
  }
  let cursor = today, current: number | null = 0;
  const countToday = records.get(today);
  if (countToday === null || countToday === undefined) current = null;
  else {
    if (countToday === 0) cursor = nextDay(today, -1);
    for (let i = 0; i <= records.size; i++) {
      const count = records.get(cursor);
      if (count == null || count <= 0) break;
      current++; cursor = nextDay(cursor, -1);
    }
  }
  return { total: [...records.values()].reduce<number>((a, b) => a + (b ?? 0), 0), activeDays: [...records.values()].filter(v => v != null && v > 0).length, unknownDays: [...records.values()].filter(v => v === null).length, longest, current };
}
export const reviewSchema = z.object({ studentId: z.string().regex(/^gb-\d{4}$/), note: z.string().trim().min(4).max(1200), dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v, 'Choose a valid date'), action: z.enum(['review', 'follow-up', 'close']) });
export const goalSchema = z.object({ studentId: z.string().regex(/^gb-\d{4}$/), goalId: z.enum(['coding', 'projects', 'interviews', 'academics']), complete: z.boolean() });
export const mappingSchema = z.object({ registerNumber: z.string().min(1), name: z.string().min(1), year: z.string().min(1), easy: z.string().min(1), medium: z.string().min(1), hard: z.string().min(1) }).refine(v => new Set(Object.values(v)).size === Object.values(v).length, 'Map each field to a different column');
export type Mapping = z.infer<typeof mappingSchema>;
export interface ImportRecord { registerNumber: string; name: string; year: number; easy: number | null; medium: number | null; hard: number | null; }
export interface RowError { row: number; field: string; message: string; }
export function validateRows(rows: Record<string, unknown>[], mapping: Mapping) {
  const errors: RowError[] = []; const records: ImportRecord[] = []; const seen = new Set<string>();
  const safe = mappingSchema.safeParse(mapping);
  if (!safe.success) return { records, errors: [{ row: 0, field: 'mapping', message: 'Required fields need distinct source columns.' }], valid: 0, invalid: rows.length };
  rows.forEach((row, index) => {
    const before = errors.length; const number = index + 2;
    const reg = String(row[mapping.registerNumber] ?? '').trim();
    const name = String(row[mapping.name] ?? '').trim(); const year = Number(row[mapping.year]);
    if (!/^[a-zA-Z0-9-]{3,32}$/.test(reg)) errors.push({ row: number, field: 'Register number', message: 'A valid register number is required.' });
    else if (seen.has(reg)) errors.push({ row: number, field: 'Register number', message: 'Duplicate register number in this batch.' });
    if (reg) seen.add(reg);
    if (!name || /^[=+@-]/.test(name) || name.length > 100) errors.push({ row: number, field: 'Name', message: 'Provide a plain-text name, up to 100 characters.' });
    if (!Number.isInteger(year) || year < 1 || year > 4) errors.push({ row: number, field: 'Year', message: 'Year must be between 1 and 4.' });
    const counts = ['easy', 'medium', 'hard'].map(field => {
      const raw = row[mapping[field as keyof Mapping]];
      if (raw === null || raw === undefined || String(raw).trim() === '') return null;
      const value = Number(raw);
      if (!Number.isSafeInteger(value) || value < 0 || value > 100000) errors.push({ row: number, field, message: 'Use a whole number from 0 to 100,000, or leave unknown.' });
      return value;
    });
    if (before === errors.length) records.push({ registerNumber: reg, name, year, easy: counts[0], medium: counts[1], hard: counts[2] });
  });
  return { records, errors, valid: records.length, invalid: rows.length - records.length };
}
export function safeEvidenceUrl(value: string): string | null {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null; } catch { return null; }
}
