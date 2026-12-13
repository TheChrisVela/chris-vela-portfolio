import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Single-Card Portfolio MVP', () => {
  test('renders single resume card with required content, SEO, JSON-LD, and zero JS/privacy leaks', async ({ page }) => {
    const externalImageRequests: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'image' && /^https?:\/\//.test(req.url()) && !req.url().startsWith('http://localhost') && !req.url().startsWith('http://127.0.0.1')) {
        externalImageRequests.push(req.url());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Single main & single resume card
    await expect(page.locator('main#main-content')).toHaveCount(1);
    await expect(page.locator('article.resume-card')).toHaveCount(1);

    // Zero blog sections, zero filter buttons, zero runtime JS scripts
    await expect(page.locator('button')).toHaveCount(0);
    await expect(page.locator('script:not([type="application/ld+json"])')).toHaveCount(0);

    // Core identity & contact links
    await expect(page.locator('h1')).toHaveText('Christopher Vela');
    await expect(page.locator('.headline')).toContainText('Staff Forward Deployed & Client Platform Engineer');
    await expect(page.locator('a[href="mailto:thechrisvela@gmail.com"]')).toBeVisible();
    await expect(page.locator('a[href="https://github.com/TheChrisVela"]')).toBeVisible();
    await expect(page.locator('a[href="https://www.linkedin.com/in/thechrisvela/"]')).toBeVisible();
    await expect(page.locator('a[href="/resume.pdf"]')).toBeVisible();

    // 4 impact metrics & experience entries
    await expect(page.locator('.metric-item')).toHaveCount(4);
    await expect(page.locator('.role-entry')).toHaveCount(5);

    // SEO canonical & Person JSON-LD
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://chris.vela.email/');
    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdRaw).toBeTruthy();
    const jsonLd = JSON.parse(jsonLdRaw!);
    expect(jsonLd['@type']).toBe('Person');
    expect(jsonLd.name).toBe('Christopher Vela');
    expect(jsonLd.url).toBe('https://chris.vela.email');
    expect(Array.isArray(jsonLd.sameAs)).toBe(true);

    // Privacy guardrails
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/443[-.\s]?617[-.\s]?1959/);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    expect(externalImageRequests).toEqual([]);
  });

  test('passes WCAG 2.1 AA on desktop (1280x800)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(blocking).toEqual([]);
  });

  test('adapts cleanly on mobile (390x844) with zero horizontal overflow and passes WCAG 2.1 AA', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasOverflow).toBe(false);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(blocking).toEqual([]);
  });

  test('renders cleanly in print media mode', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    const bgImage = await page.evaluate(() => getComputedStyle(document.body).backgroundImage);
    expect(bgImage).toBe('none');

    const watermarkDisplay = await page.evaluate(() => {
      const el = document.querySelector('.chart-watermark');
      return el ? getComputedStyle(el).display : 'none';
    });
    expect(watermarkDisplay).toBe('none');
  });
});
