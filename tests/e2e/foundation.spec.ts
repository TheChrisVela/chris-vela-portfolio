import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'Mobile', width: 390, height: 844 },
  { name: 'Tablet', width: 768, height: 1024 },
  { name: 'Desktop', width: 1440, height: 900 },
] as const;

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('renders Catalog Card above the fold with zero horizontal overflow and zero WCAG 2.1 AA violations', async ({
      page,
    }) => {
      const response = await page.goto('/');
      expect(response?.status()).toBe(200);

      // Zero horizontal overflow
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

      // Above-the-fold Catalog Card visibility
      const catalogCard = page.getByTestId('catalog-card');
      await expect(catalogCard).toBeVisible();
      await expect(catalogCard.getByRole('heading', { level: 1 })).toHaveText(
        'VELA, CHRIS.'
      );

      const cardBox = await catalogCard.boundingBox();
      expect(cardBox).not.toBeNull();
      if (vp.width >= 768 && cardBox) {
        expect(cardBox.y).toBeGreaterThanOrEqual(0);
        expect(cardBox.y + cardBox.height).toBeLessThanOrEqual(vp.height);
      } else {
        // On Mobile (390x844), header, identity, links, summary, and >=3 impacts sit above the fold
        const h1Box = await catalogCard
          .getByRole('heading', { level: 1 })
          .boundingBox();
        const thirdImpactBox = await catalogCard
          .locator('#catalog-impact-heading + ul li')
          .nth(2)
          .boundingBox();
        expect(h1Box).not.toBeNull();
        expect(thirdImpactBox).not.toBeNull();
        expect(h1Box!.y).toBeLessThan(vp.height);
        expect(thirdImpactBox!.y + thirdImpactBox!.height).toBeLessThanOrEqual(
          vp.height
        );
      }

      // Deterministic call numbers with ISO + Unix epoch metadata
      const catTime = catalogCard.locator('time[data-unix-epoch]').first();
      await expect(catTime).toHaveAttribute('data-unix-epoch', '1797033600');

      // Shared Slice 0 components present
      const switcher = page.getByTestId('spike-switcher');
      await expect(switcher).toBeVisible();
      await expect(switcher.getByRole('link')).toHaveCount(4);
      await expect(page.getByTestId('loop-card')).toHaveCount(5);
      await expect(page.getByTestId('stacks-card')).toHaveCount(4);

      // WCAG 2.1 AA accessibility scan
      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(axeResults.violations).toEqual([]);
    });

    test('renders full readable content with javaScriptEnabled: false', async ({
      browser,
      baseURL,
    }) => {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        javaScriptEnabled: false,
      });
      const page = await context.newPage();
      await page.goto(`${baseURL}/`);

      await expect(page.getByTestId('catalog-card')).toBeVisible();
      await expect(page.getByTestId('loop-card')).toHaveCount(5);
      await expect(page.getByTestId('stacks-card')).toHaveCount(4);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);

      await context.close();
    });
  });
}

test('includes valid JSON-LD Person schema without phone number and clean print media view', async ({
  page,
}) => {
  await page.goto('/');

  const jsonLdText = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(jsonLdText).toBeTruthy();
  const parsed = JSON.parse(jsonLdText!);
  expect(parsed['@type']).toBe('Person');
  expect(parsed.name).toBe('Chris Vela');
  expect(parsed.telephone).toBeUndefined();

  const html = await page.content();
  expect(html).not.toMatch(/\b\d{3}[-.]\d{3}[-.]\d{4}\b/);
  expect(html).not.toContain('tel:');

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByTestId('spike-switcher')).toBeHidden();
  await expect(page.getByTestId('catalog-card')).toBeVisible();
});
