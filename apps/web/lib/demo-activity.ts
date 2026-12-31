import type { DayActivity, Student } from '@guidebook/shared';
// Deterministic demo source. This adapter is never used as a live provider.
export function demoActivity(students: Student[], month: number): DayActivity[] {
  const start = Date.UTC(2026, 0, 1), end = Date.UTC(2026, month + 1, 0);
  return Array.from({ length: Math.round((end - start) / 86400000) + 1 }, (_, i) => {
    const date = new Date(start + i * 86400000).toISOString().slice(0, 10);
    if (!students.length || i % 83 === 0 || students.every(s => s.difficulty === null)) return { date, count: null };
    const count = students.reduce((sum, s) => { if (s.difficulty === null) return sum; const seed = Number(s.id.slice(3)); return sum + ((i * 13 + seed * 7) % 9 < 3 ? 0 : 1 + (i * 7 + seed) % 8); }, 0);
    return { date, count };
  });
}
