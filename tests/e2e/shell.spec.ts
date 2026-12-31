import { test, expect } from '@playwright/test';
for (const role of ['Student', 'Mentor', 'HoD']) {
  test(`${role} local role session and mobile shell`, async ({ page }) => {
    await page.goto('/login'); await page.getByRole('radio', { name: role, exact: false }).check(); await page.getByRole('button', { name: `Open ${role} demo` }).click();
    await expect(page).toHaveURL(new RegExp(`/${role.toLowerCase()}$`));
    await expect(page.locator('.demo-indicator')).toContainText('Demo data');
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'More destinations' }).click(); await expect(page.getByRole('dialog')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
test('anonymous access redirects and role URL cannot elevate', async ({ page }) => {
  await page.goto('/hod'); await expect(page).toHaveURL(/\/login$/);
  await page.getByRole('button', { name: 'Open Student demo' }).click(); await page.goto('/hod'); await expect(page).toHaveURL(/\/student$/);
});
