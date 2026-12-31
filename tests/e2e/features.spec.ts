import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
async function login(page: Page, role: string) { await page.goto('/login'); await page.getByRole('radio', { name: role, exact: false }).check(); await page.getByRole('button', { name: `Open ${role} demo` }).click(); await expect(page).toHaveURL(new RegExp(`/${role.toLowerCase()}$`)); }
test('student charts, own goals and all interior destinations', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', message => { if (message.type() === 'error' && /hydrat|uncaught|cannot update/i.test(message.text())) errors.push(message.text()); }); await login(page, 'Student');
  await expect(page.getByRole('img', { name: 'Cumulative problems solved' })).toBeVisible(); await expect(page.locator('.chart-total')).toContainText('142');
  await page.getByRole('combobox', { name: 'Month filter' }).selectOption('0'); await expect(page.locator('.chart-total')).toContainText('12'); await expect(page.getByLabel('Inspect contribution date')).toHaveValue('2026-01-31'); await expect(page.getByLabel('Inspect contribution date')).toHaveAttribute('max', '2026-01-31');
  for (const route of ['academics', 'coding', 'github', 'projects', 'certifications', 'activities', 'feedback', 'goals']) { const response = await page.goto(`/student/${route}`); expect(response?.status()).toBe(200); await expect(page.locator('main h1')).toBeVisible(); }
  const goal = page.getByRole('checkbox', { name: 'Solve 150+ coding problems' }); await goal.click(); await expect(page.getByRole('status')).toContainText('Goal saved'); await page.reload(); await expect(goal).toBeChecked();
  expect((await page.request.get('/api/students/gb-0482')).status()).toBe(404); expect(errors).toEqual([]);
});
test('HoD cohort filters, pagination, mapping errors and corrected sync', async ({ page }) => {
  await login(page, 'HoD'); await expect(page.locator('.metric').first()).toContainText('960');
  await page.getByRole('combobox', { name: 'Year filter' }).selectOption('3'); await expect(page.locator('.metric').first()).toContainText('240');
  await page.getByRole('combobox', { name: 'Section filter' }).selectOption('A'); await expect(page.locator('.metric').first()).toContainText('80');
  await page.goto('/hod/students'); await page.getByRole('button', { name: 'Next page' }).click(); await expect(page.locator('.pagination')).toContainText('9–16');
  await page.getByRole('textbox', { name: 'Search students' }).fill('not-a-student'); await expect(page.getByRole('heading', { name: 'No students match these filters.' })).toBeVisible();
  await page.goto('/hod/connections'); await page.getByRole('button', { name: 'Connect demo workbook' }).click(); await page.getByRole('button', { name: 'Continue', exact: true }).click(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Validate sample' }).click(); await expect(page.locator('.validation-counts')).toContainText('2invalid rows');
  await page.getByRole('button', { name: 'Continue', exact: true }).click(); await page.getByRole('button', { name: 'Run simulated sync' }).click(); await expect(page.locator('main [role=alert]')).toContainText('last good dashboard and history are preserved');
  await page.getByRole('button', { name: 'Review validation' }).click(); await page.getByRole('checkbox', { name: 'Use corrected sample rows' }).check(); await page.getByRole('button', { name: 'Validate sample' }).click(); await expect(page.locator('.validation-counts')).toContainText('0invalid rows');
  await page.getByRole('button', { name: 'Continue', exact: true }).click(); await page.getByRole('button', { name: 'Run simulated sync' }).click(); await expect(page.getByRole('status')).toContainText('Simulated import published');
  const changed = await (await page.request.get('/api/students/gb-0481')).json(); expect(changed.student.difficulty).toEqual([90, 48, 14]);
});
test('mentor assigned detail, review save, evidence and ID tampering', async ({ page }) => {
  await login(page, 'Mentor'); await page.goto('/mentor/mentees/gb-0481');
  await page.getByRole('textbox', { name: 'Mentor note' }).fill('Please share the final project report.'); await page.getByRole('button', { name: 'Save demo review' }).click(); await expect(page.getByRole('status')).toContainText('Review saved'); await page.reload(); await expect(page.locator('.review-history')).toContainText('Please share the final project report.');
  await page.getByRole('button', { name: 'View evidence record' }).click(); await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape');
  const tabs = ['Academics', 'Coding', 'GitHub', 'Projects', 'Activities', 'Evidence']; for (const t of tabs) { await page.getByRole('tab', { name: t, exact: true }).click(); await expect(page.getByRole('tabpanel')).toBeVisible(); }
  await page.goto('/mentor/mentees/gb-0487'); await expect(page.getByRole('heading', { name: 'Coding history unavailable' })).toBeVisible(); await page.getByRole('tab', { name: 'Coding', exact: true }).click(); await expect(page.getByRole('heading', { name: 'No coding observations have been imported.' })).toBeVisible();
  expect((await page.request.get('/api/students/gb-0001')).status()).toBe(404); expect((await page.request.get('/api/connections')).status()).toBe(403);
  await page.goto('/mentor/mentees/gb-0001'); await expect(page.getByRole('heading', { name: 'Let’s find your way back.' })).toBeVisible();
});
test('every faculty and department destination is meaningful', async ({ page }) => {
  for (const role of ['HoD', 'Mentor']) { await page.context().clearCookies(); await login(page, role); const paths = await page.locator('nav[aria-label="Workspace"] a').evaluateAll(links => links.map(a => a.getAttribute('href')!).filter(Boolean)); for (const route of paths) { const response = await page.goto(route); expect(response?.status(), route).toBe(200); await expect(page.locator('main h1')).toBeVisible(); await expect(page.locator('main .card, main .metrics-grid').first()).toBeVisible(); } }
});
for (const role of ['Student', 'Mentor', 'HoD']) {
  test(`${role} seven viewport widths and dashboard accessibility`, async ({ page }) => {
    await login(page, role);
    for (const width of [360, 390, 430, 768, 1024, 1280, 1440]) { await page.setViewportSize({ width, height: 900 }); await expect(page.locator('main h1')).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${role} at ${width}`).toBe(true); if ([390, 1440].includes(width)) await page.screenshot({ path: `output/playwright/${role.toLowerCase()}-${width}.png`, fullPage: true, caret: 'initial' }); }
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).exclude('nextjs-portal').analyze(); expect(result.violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
  });
}
test('login and wizard accessibility at smallest mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 }); await page.goto('/login');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).exclude('nextjs-portal').analyze()).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
  await login(page, 'HoD'); await page.goto('/hod/connections');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).exclude('nextjs-portal').analyze()).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
