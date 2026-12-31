import { describe, expect, it } from 'vitest';
import { cohortMetrics, difficultyAt, contributionStats, solvedAt, type Student } from './index';
const known = { id: 'gb-0001', monthlyProblems: [10, 20, ...Array(10).fill(0)], difficulty: [18, 9, 3], academicStatus: 'On track' } as Student;
const missing = { ...known, id: 'gb-0002', difficulty: null, academicStatus: 'Not assessed' } as Student;
describe('scoped metrics and provenance semantics', () => {
  it('computes filtered period totals and exact difficulty sums', () => { expect(solvedAt(known, 0)).toBe(10); expect(solvedAt(known, 1)).toBe(30); expect(difficultyAt(known, 0)?.reduce((a, b) => a + b, 0)).toBe(10); expect(difficultyAt(known, 1)).toEqual([18, 9, 3]); });
  it('keeps missing distinct from zero and computes real coverage denominator', () => { const m = cohortMetrics([known, missing], 1); expect(m.count).toBe(2); expect(m.covered).toBe(1); expect(m.coverage).toBe(50); expect(m.total).toBe(30); expect(m.notAssessed).toBe(1); expect(m.atRisk).toBe(0); expect(solvedAt(missing, 1)).toBeNull(); });
  it('does not invent percentages for an empty cohort', () => { const m = cohortMetrics([], 11); expect(m.coverage).toBeNull(); expect(m.participation).toBeNull(); expect(m.total).toBe(0); });
});
describe('observed GitHub streaks', () => {
  it('counts leap days and crosses year boundaries', () => { expect(contributionStats([{ date: '2024-02-28', count: 1 }, { date: '2024-02-29', count: 2 }, { date: '2024-03-01', count: 1 }], '2024-03-01').current).toBe(3); expect(contributionStats([{ date: '2025-12-31', count: 1 }, { date: '2026-01-01', count: 2 }], '2026-01-01').longest).toBe(2); });
  it('preserves yesterday’s streak if today is observed zero', () => { const m = contributionStats([{ date: '2026-12-29', count: 2 }, { date: '2026-12-30', count: 3 }, { date: '2026-12-31', count: 0 }], '2026-12-31'); expect(m.current).toBe(2); expect(m.total).toBe(5); });
  it('marks unknown today as uncertain and gaps break known runs', () => { const m = contributionStats([{ date: '2026-12-27', count: 2 }, { date: '2026-12-29', count: 3 }, { date: '2026-12-30', count: null }], '2026-12-30'); expect(m.current).toBeNull(); expect(m.longest).toBe(1); expect(m.unknownDays).toBe(1); });
  it('ignores future contributions', () => { expect(contributionStats([{ date: '2027-01-01', count: 99 }], '2026-12-31').total).toBe(0); });
});
