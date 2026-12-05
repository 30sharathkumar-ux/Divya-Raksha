'use strict';
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

async function expectAccessible(page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(result.violations).toEqual([]);
}

test('home renders without page or CSP errors and passes accessibility checks', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Content Security Policy')) errors.push(message.text());
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle(/Divya Raksha/);
  await expect(page.getByRole('heading', { name: 'Speak, ask me anything.' })).toBeVisible();
  expect(errors).toEqual([]);
  await expectAccessible(page);
});

test('typed scam descriptions reach an announced scam verdict', async ({ page }) => {
  await page.goto('/#/check', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Or type it').fill('A CBI officer says I am under digital arrest on a video call.');
  await page.getByRole('button', { name: 'Check', exact: true }).click();

  await expect(page).toHaveURL(/#\/result$/);
  await expect(page.locator('.verdict.scam[role="alert"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Call 1930' })).toHaveAttribute('href', 'tel:1930');
});

test('SMS guard flags a suspicious KYC link', async ({ page }) => {
  await page.goto('/#/sms', { waitUntil: 'domcontentloaded' });
  await page.locator('#sms-text').fill('The bank says my KYC is pending and my account will block. Click the link immediately.');
  await page.getByRole('button', { name: 'Check SMS', exact: true }).click();

  await expect(page.locator('#sms-result .verdict.scam[role="alert"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Report on Chakshu' })).toBeVisible();
});

test('SMS guard announces safe and suspicious results', async ({ page }) => {
  await page.goto('/#/sms', { waitUntil: 'domcontentloaded' });
  const announcement = page.locator('#sms-announcement');
  const message = page.locator('#sms-text');

  await message.fill('Hi beta, reached home safely. Will call you at night.');
  await page.getByRole('button', { name: 'Check SMS', exact: true }).click();
  await expect(page.locator('#sms-result .verdict.safe')).toBeVisible();
  await expect(announcement).toHaveText(/No danger signs in this SMS/);

  await message.fill('Your order has been shipped. Track your account order at amazon.in/track');
  await page.getByRole('button', { name: 'Check SMS', exact: true }).click();
  await expect(page.locator('#sms-result .verdict.suspicious')).toBeVisible();
  await expect(announcement).toHaveText(/Careful — suspicious SMS/);
});

test('family composer traps keyboard focus, restores it, and passes accessibility checks', async ({ page }) => {
  await page.goto('/#/check', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Or type it').fill('A CBI officer says I am under digital arrest on a video call.');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.locator('.verdict.scam')).toBeVisible();

  const opener = page.getByRole('button', { name: 'Tell family', exact: true });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Tell your family' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-ss="close"]')).toBeFocused();
  await expectAccessible(page);

  await page.keyboard.press('Shift+Tab');
  const lastControl = dialog.getByRole('button', { name: 'Copy', exact: true });
  await expect(lastControl).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.locator('[data-ss="close"]')).toBeFocused();
  await page.keyboard.press('Escape');

  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('check page fits a mobile viewport without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/check', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'What happened? Tell me' })).toBeVisible();
  const dimensions = await page.locator('body').evaluate((body) => ({
    clientWidth: body.clientWidth,
    scrollWidth: body.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});
