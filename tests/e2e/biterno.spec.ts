import { expect, test } from '@playwright/test';

test.describe('Biterno bilingual end-to-end flows', () => {
  test('loads Persian RTL home, switches to English LTR, and navigates markets', async ({
    page,
  }) => {
    await page.goto('/fa');
    await expect(page.locator('[data-locale="fa"]')).toHaveAttribute('dir', 'rtl');

    await page.getByTestId('language-switcher').click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator('[data-locale="en"]')).toHaveAttribute('dir', 'ltr');

    await page.goto('/en/rates');
    await expect(page.getByText('Live Exchange Rates')).toBeVisible();
    await page.getByRole('link', { name: 'Details' }).first().click();
    await expect(page).toHaveURL(/\/en\/rates\/[A-Z]+$/);
  });

  test('executes instant exchange quote and simulated confirmation', async ({ page }) => {
    await page.goto('/en/converter');
    await page.getByLabel('Source Asset (You Pay)').fill('100');
    await page.getByRole('button', { name: 'Refresh Quote' }).click();
    await page.getByRole('button', { name: /Confirm & Record Exchange/ }).click();
    await expect(page.getByTestId('exchange-receipt')).toBeVisible();
  });

  test('logs in and performs dashboard demo deposit', async ({ page }) => {
    await page.goto('/en/login');
    await page.getByLabel('Mobile Number or Email').fill('user@biterno.com');
    await page.getByLabel('Password').fill('123456');
    await page.getByRole('button', { name: 'Sign In to Biterno' }).click();
    await expect(page).toHaveURL(/\/en\/dashboard/);

    await page.getByRole('button', { name: 'Deposit' }).first().click();
    await page.getByRole('button', { name: 'Record Demo Deposit' }).click();
    await expect(page.getByText(/Demo deposit recorded/)).toBeVisible();
  });
});
