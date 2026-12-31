import React from 'react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Goals } from './mentoring';
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('goal save outcomes', () => {
  it('confirms a successful session save and updates progress', async () => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) })); render(<Goals studentId="gb-0481" initial={{ projects: true }}/>); fireEvent.click(screen.getByRole('checkbox', { name: 'Solve 150+ coding problems' })); await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Goal saved')); expect(screen.getByRole('checkbox', { name: 'Solve 150+ coding problems' })).toBeChecked(); expect(screen.getByText('2/4')).toBeInTheDocument(); });
  it('keeps the previous goal when the network fails', async () => { vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline'))); render(<Goals studentId="gb-0481" initial={{ coding: false }}/>); fireEvent.click(screen.getByRole('checkbox', { name: 'Solve 150+ coding problems' })); await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('previous goal is preserved')); expect(screen.getByRole('checkbox', { name: 'Solve 150+ coding problems' })).not.toBeChecked(); });
});
