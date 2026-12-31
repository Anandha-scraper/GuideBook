import { describe, it, expect } from 'vitest';
import { validateRows, safeEvidenceUrl, mappingSchema, reviewSchema } from './index';
const mapping = { registerNumber: 'reg', name: 'name', year: 'year', easy: 'easy', medium: 'medium', hard: 'hard' };
const row = { reg: 'DEMO123', name: 'Fictional Student', year: 3, easy: 0, medium: 2, hard: 1 };
describe('one-way source validation', () => {
  it('keeps empty and null unknown, while preserving observed zero', () => { const result = validateRows([{ ...row, medium: '', hard: null }], mapping); expect(result.invalid).toBe(0); expect(result.records[0]).toMatchObject({ easy: 0, medium: null, hard: null }); });
  it('rejects duplicate registers and missing identity, with source row numbers', () => { const result = validateRows([row, row, { ...row, reg: '' }], mapping); expect(result.valid).toBe(1); expect(result.invalid).toBe(2); expect(result.errors.map(e => e.row)).toEqual([3, 4]); });
  it('rejects invalid year, formula-like input, negative or fractional counts', () => { const result = validateRows([{ ...row, name: '=IMPORTXML()', year: 'third', easy: -1, medium: 1.5 }], mapping); expect(result.records).toEqual([]); expect(result.errors).toHaveLength(4); });
  it('requires distinct source mappings', () => { expect(mappingSchema.safeParse({ ...mapping, hard: 'easy' }).success).toBe(false); expect(validateRows([row], { ...mapping, name: '' }).invalid).toBe(1); });
  it('permits only HTTPS evidence URLs without embedded credentials', () => { expect(safeEvidenceUrl('javascript:alert(1)')).toBeNull(); expect(safeEvidenceUrl('https://name:secret@example.com')).toBeNull(); expect(safeEvidenceUrl('https://example.com/project')).toBe('https://example.com/project'); });
  it('rejects impossible review dates', () => { expect(reviewSchema.safeParse({ studentId: 'gb-0481', note: 'Review this', dueDate: '2026-02-30', action: 'review' }).success).toBe(false); });
});
