import 'server-only';
import type { Student, DayActivity } from '@guidebook/shared';
import { DEMO_STUDENT_ID } from '@guidebook/shared';

export const students: Student[] = Array.from({ length: 960 }, (_, i) => {
  const year = Math.floor(i / 240) + 1;
  const local = i % 240;
  const own = i === 480;
  const missing = i % 27 === 0 && !own;
  const monthly = own ? [12, 9, 12, 10, 14, 11, 13, 12, 13, 11, 13, 12] : Array.from({ length: 12 }, (_, m) => missing ? 0 : 2 + ((i * 17 + m * 11) % 28));
  const total = monthly.reduce((a, b) => a + b, 0);
  const easy = own ? 84 : Math.floor(total * .58), medium = own ? 46 : Math.floor(total * .31);
  return {
    id: `gb-${String(i + 1).padStart(4, '0')}`, name: own ? 'Student A' : i > 480 && i < 504 ? `Student ${String.fromCharCode(65 + i - 480)}` : `Learner ${String(i + 1).padStart(3, '0')}`,
    registerNumber: `DEMO26${String(i + 1).padStart(4, '0')}`, department: 'cse', year, section: local < 80 ? 'A' : local < 160 ? 'B' : 'C',
    mentorUid: i >= 480 && i < 504 ? 'demo-mentor' : `mentor-${Math.floor(i / 24)}`,
    mentor: i >= 480 && i < 504 ? 'Dr. N. Arun' : ['Dr. V. Raman', 'Ms. N. Kavya', 'Dr. S. Prakash', 'Ms. R. Divya'][Math.floor(i / 24) % 4],
    academicStatus: missing ? 'Not assessed' : i % 19 === 6 ? 'At risk' : 'On track',
    cgpa: missing ? null : Math.round((6.1 + (i * 7 % 33) / 10) * 10) / 10,
    codingLevel: missing ? null : own ? 'L3' : `L${1 + i % 4}`,
    monthlyProblems: monthly, difficulty: missing ? null : [easy, medium, total - easy - medium],
    verification: missing ? 'No record' : i % 5 === 0 ? 'Pending review' : 'Verified',
    nextReview: i % 4 === 0 ? '2027-01-12' : '2026-12-28',
    supportReason: missing ? null : i % 19 === 6 ? ['Low recent activity', 'Evidence needs review', 'Mentor follow-up requested'][i % 3] : null,
    projectsCompleted: own ? 2 : i % 4, mockInterviews: own ? 2 : i % 5,
    lastActivity: missing ? null : `2026-12-${String(20 + i % 11).padStart(2, '0')}`,
  };
});
export function activityFor(student: Student, month = 11): DayActivity[] {
  const start = Date.parse('2026-01-01T00:00:00Z');
  const end = Date.UTC(2026, month + 1, 0); const seed = Number(student.id.slice(3));
  return Array.from({ length: Math.round((end - start) / 86400000) + 1 }, (_, i) => ({
    date: new Date(start + i * 86400000).toISOString().slice(0, 10),
    count: student.difficulty === null || i % 83 === 0 ? null : (i * 13 + seed * 7) % 9 < 3 ? 0 : 1 + (i * 7 + seed) % 8,
  }));
}
export const defaultMapping = { registerNumber: 'Reg No', name: 'Name', year: 'Yr', easy: 'LC Easy', medium: 'LC Medium', hard: 'LC Hard' };
export const sourceColumns = ['Reg No', 'Name', 'Yr', 'LC Easy', 'LC Medium', 'LC Hard', 'Notes'];
export function sampleRows(valid: boolean): Record<string, unknown>[] {
  return [
    { 'Reg No': 'DEMO260481', Name: 'Student A', Yr: 3, 'LC Easy': 90, 'LC Medium': 48, 'LC Hard': 14 },
    { 'Reg No': valid ? 'DEMO260482' : '', Name: 'Student B', Yr: 3, 'LC Easy': valid ? 165 : -5, 'LC Medium': 121, 'LC Hard': 18 },
    { 'Reg No': 'DEMO260483', Name: 'Student C', Yr: valid ? 3 : 'third', 'LC Easy': 202, 'LC Medium': 152, 'LC Hard': 17 },
  ];
}
export const projectsFor = (student: Student) => [
  { id: 'campus', name: student.id === DEMO_STUDENT_ID ? 'CampusConnect' : 'Campus resource hub', description: 'A student activity hub for the web.', status: 'In progress', milestones: [{ name: 'Requirements & design', status: 'Verified' }, { name: 'Core development', status: 'Verified' }, { name: 'Testing & refinement', status: 'Pending review' }, { name: 'Deployment', status: 'No record' }] },
  ...Array.from({ length: student.projectsCompleted }, (_, i) => ({ id: `completed-${i}`, name: ['Study planner', 'Community library', 'Algorithms notebook'][i], description: ['A thoughtful weekly study companion.', 'A shared catalogue for the campus.', 'Documented coding practice and learnings.'][i], status: 'Completed', milestones: [{ name: 'Project evidence', status: 'Verified' }] })),
];
