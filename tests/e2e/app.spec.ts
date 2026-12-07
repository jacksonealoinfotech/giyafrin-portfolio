import { expect, test } from '@playwright/test';

test.describe('Portfolio', () => {
  // The intro splash shows once per session; mark it as seen so tests start on the page.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem('giyafrin:intro-seen', '1');
    });
  });

  test('home, filtering, project page and 404', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: /visual stories/i })).toBeVisible();

    const work = page.locator('#work');
    await work.getByRole('button', { name: /^Poster Design/ }).click();
    await expect(work.locator('article')).toHaveCount(2);
    await work.getByRole('button', { name: /^All/ }).click();
    await expect(work.locator('article')).toHaveCount(10);

    await work.getByRole('link', { name: /Kora Coffee Roasters/ }).click();
    await expect(page).toHaveURL(/\/work\/kora-coffee-roasters$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Kora Coffee Roasters' })).toBeVisible();
    await expect(page).toHaveTitle(/Kora Coffee Roasters/);

    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { level: 1, name: /lost in the/i })).toBeVisible();
  });

  test('contact form validates required fields', async ({ page }) => {
    await page.goto('/#contact');
    await page.getByRole('button', { name: /send message/i }).click();
    await expect(page.getByText('Please enter your name.')).toBeVisible();
    await expect(page.getByText('Pick a budget range.')).toBeVisible();
  });
});

test.describe('Intro splash', () => {
  test('plays on first visit, can be skipped, and reveals the hero', async ({ page }) => {
    await page.goto('/');
    const skip = page.getByRole('button', { name: /skip intro/i });
    await expect(skip).toBeVisible();
    await skip.click();
    await expect(skip).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: /visual stories/i })).toBeVisible();

    // Not shown again in the same session.
    await page.reload();
    await expect(page.getByRole('button', { name: /skip intro/i })).toHaveCount(0);
  });
});
