import type { Student, Mapping } from '@guidebook/shared';
export interface Review { id: string; studentId: string; note: string; dueDate: string; action: string; createdAt: string; author: string; }
export interface DemoStore { reviews: Review[]; goals: Record<string, boolean>; mapping: Mapping; sourceConnected: boolean; sourceTab: string; lastSuccess: string; runs: { id: string; status: string; count: number; time: string }[]; overrides: Record<string, Student>; }
