import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
async function enter(page: Page, role: string) {
  await page.goto('/login/'); await page.getByRole('radio', { name: role, exact: false }).check();
  await page.getByRole('button', { name: `Open ${role} demo` }).click();
  await expect(page).toHaveURL(new RegExp(`/${role.toLowerCase()}/$`)); await expect(page.locator('main h1')).toBeVisible();
}
test.beforeEach(async ({ page }) => {
  const forbidden: string[] = [];
  page.on('request', request => { const url = new URL(request.url()); if (url.pathname.startsWith('/api/') || !['127.0.0.1', 'localhost', new URL(process.env.DEMO_BASE_URL ?? 'http://127.0.0.1:3001').hostname].includes(url.hostname)) forbidden.push(url.href); });
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && /hydrat|uncaught|cannot update/i.test(message.text())) errors.push(message.text()); });
  await page.exposeFunction('verifyDemoNetwork', () => { expect(forbidden).toEqual([]); expect(errors).toEqual([]); });
});
test.afterEach(async ({ page }) => { if (!page.isClosed()) await page.evaluate(async () => { await (window as unknown as { verifyDemoNetwork: () => Promise<void> }).verifyDemoNetwork(); }); });

test('student chart filters, persistent goals, reset and all direct routes', async ({ page }) => {
  await enter(page, 'Student'); await expect(page.locator('.chart-total')).toContainText('142');
  await page.getByRole('combobox', { name: 'Month filter' }).selectOption('0'); await expect(page.locator('.chart-total')).toContainText('12');
  await expect(page.getByLabel('Inspect contribution date')).toHaveAttribute('max', '2026-01-31');
  const links = await page.locator('nav[aria-label="Workspace"] a').evaluateAll(links => links.map(a => a.getAttribute('href')!));
  for (const route of links) { expect((await page.goto(route))?.status()).toBe(200); await expect(page.locator('main h1')).toBeVisible(); }
  await page.goto('/student/goals/'); const goal = page.getByRole('checkbox', { name: 'Solve 150+ coding problems' });
  await goal.check(); await expect(page.getByRole('status')).toContainText('Goal saved in this browser'); await page.reload(); await expect(goal).toBeChecked();
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click(); await expect(goal).not.toBeChecked(); await page.reload(); await expect(goal).not.toBeChecked();
});
test('mentor details refresh, scoped unavailable records, notes shared across fictional roles', async ({ page }) => {
  await enter(page, 'Mentor');
  await page.locator('.student-name').first().click(); await expect(page).toHaveURL(/\/mentor\/mentees\/\?student=gb-0481$/);
  await page.getByRole('textbox', { name: 'Mentor note' }).fill('Please share the final project report.'); await page.getByRole('button', { name: 'Save demo review' }).click();
  await expect(page.getByRole('status')).toContainText('Review saved in this browser'); await page.reload(); await expect(page.locator('.review-history')).toContainText('Please share the final project report.');
  for (const tab of ['Academics', 'Coding', 'GitHub', 'Projects', 'Activities', 'Evidence']) { await page.getByRole('tab', { name: tab, exact: true }).click(); await expect(page.getByRole('tabpanel')).toBeVisible(); }
  await page.goto('/mentor/mentees/?student=gb-0001'); await expect(page.getByRole('heading', { name: 'Record unavailable' })).toBeVisible();
  await page.goto('/mentor/mentees/?student=gb-0487'); await expect(page.getByRole('heading', { name: 'Coding history unavailable' })).toBeVisible();
  await page.getByRole('tab', { name: 'Coding', exact: true }).click(); await expect(page.getByRole('heading', { name: 'No coding observations have been imported.' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch demo role' }).first().click(); await enter(page, 'Student');
  await page.goto('/student/feedback/'); await expect(page.locator('.feedback-quote')).toContainText('Please share the final project report.');
});
test('HoD filters, corrected import, failure preservation and reload', async ({ page }) => {
  await enter(page, 'HoD'); await expect(page.locator('.metric').first()).toContainText('960');
  await page.getByRole('combobox', { name: 'Year filter' }).selectOption('3'); await expect(page.locator('.metric').first()).toContainText('240');
  await page.getByRole('combobox', { name: 'Section filter' }).selectOption('A'); await expect(page.locator('.metric').first()).toContainText('80');
  await page.goto('/hod/students/'); await page.getByRole('button', { name: 'Next page' }).click(); await expect(page.locator('.pagination')).toContainText('9–16');
  await page.getByRole('textbox', { name: 'Search students' }).fill('no-such-record'); await expect(page.getByRole('heading', { name: 'No students match these filters.' })).toBeVisible();
  await page.goto('/hod/connections/'); await page.getByRole('button', { name: 'Connect demo workbook' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click(); await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Validate sample' }).click(); await expect(page.locator('.validation-counts')).toContainText('2invalid rows');
  await page.getByRole('button', { name: 'Continue', exact: true }).click(); await page.getByRole('button', { name: 'Run simulated sync' }).click(); await expect(page.locator('main [role=alert]')).toContainText('last good dashboard');
  await page.getByRole('button', { name: 'Review validation' }).click(); await page.getByRole('checkbox', { name: 'Use corrected sample rows' }).check(); await page.getByRole('button', { name: 'Validate sample' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click(); await page.getByRole('button', { name: 'Run simulated sync' }).click(); await expect(page.getByRole('status')).toContainText('Simulated import published');
  await page.reload(); await expect(page.locator('.run-list')).toContainText('Published'); await expect(page.locator('.run-list')).toContainText('Failed');
  await page.goto('/hod/students/?student=gb-0481'); await page.getByRole('tab', { name: 'Coding', exact: true }).click(); await expect(page.locator('.chart-total')).toContainText('152');
});
test('all faculty destinations and static 404s', async ({ page }) => {
  for (const role of ['Mentor','HoD']) {
    await enter(page, role); const links = await page.locator('nav[aria-label="Workspace"] a').evaluateAll(links => links.map(a => a.getAttribute('href')!));
    for (const route of links) { expect((await page.goto(route))?.status(), route).toBe(200); await expect(page.locator('main h1')).toBeVisible(); await expect(page.locator('main .card, main .metrics-grid').first()).toBeVisible(); }
  }
  expect((await page.request.get('/api/students/'))?.status()).toBe(404); expect((await page.request.get('/unknown-route/'))?.status()).toBe(404);
});
test('corrupt and blocked storage recover visibly', async ({ page }) => {
  await page.goto('/login/'); await page.evaluate(() => localStorage.setItem('guidebook-demo-v1', '{broken')); await page.reload();
  await expect(page.locator('.demo-storage-warning')).toContainText('Saved demo data could not be read'); await page.getByRole('button', { name: 'Reset demo', exact: true }).click(); await expect(page.locator('.demo-storage-warning')).toHaveCount(0);
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Blocked'); }; });
  await enter(page, 'Student');
  await expect(page.locator('.demo-storage-warning')).toContainText('Browser storage is unavailable');
  await page.reload();
  await expect(page).toHaveURL(/\/login\/$/);
});
test('static login and connection wizard are accessible on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 }); await page.goto('/login/');
  for (const route of ['/login/', '/hod/connections/']) {
    if (route.startsWith('/hod/')) { await enter(page, 'HoD'); await page.goto(route); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
  }
});
for (const role of ['Student','Mentor','HoD']) test(`${role} seven widths, navigation and accessibility`, async ({ page }) => {
  await enter(page, role);
  for (const width of [360,390,430,768,1024,1280,1440]) {
    await page.setViewportSize({ width, height: 900 }); await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${role} at ${width}`).toBe(true);
    if (width === 390) { await page.getByRole('button', { name: 'Open navigation' }).click(); await expect(page.getByRole('dialog')).toBeVisible(); await page.getByRole('button', { name: 'Close navigation' }).click(); }
    if ([390,1440].includes(width)) await page.screenshot({ path: `output/playwright/demo-${role.toLowerCase()}-${width}.png`, fullPage: true });
  }
  expect((await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
});
