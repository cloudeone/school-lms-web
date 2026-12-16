import { expect, test } from '@playwright/test';

test.describe('Public pages & portal navigation', () => {
  test('landing page renders without horizontal overflow and links to portals', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /Sistem Pembelajaran Digital Terpadu/i }),
    ).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);

    await page.getByRole('link', { name: /Masuk sebagai Murid/i }).click();
    await expect(page).toHaveURL(/\/login\/murid/);
    await expect(page.getByRole('heading', { name: /Masuk sebagai Murid/i })).toBeVisible();
  });

  test('student login portal validates empty form submission and autofills demo credentials', async ({
    page,
  }) => {
    await page.goto('/login/murid');
    await page.getByRole('button', { name: /Masuk Portal/i }).click();
    await expect(page.getByText(/Masukkan alamat email sekolah yang valid/i)).toBeVisible();

    await page.getByRole('button', { name: /Login Demo Murid/i }).click();
    await expect(page.getByLabel('Email Sekolah')).toHaveValue('murid@smk.test');
    await expect(page.getByLabel('Kata Sandi')).toHaveValue('MuridLms123!');
  });

  test('program kejuruan page loads cleanly', async ({ page }) => {
    await page.goto('/program');
    await expect(
      page.getByRole('heading', { name: /Program Kejuruan & Alur Pembelajaran/i }),
    ).toBeVisible();
  });
});
