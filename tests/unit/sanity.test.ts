import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildCallNumberMetadata,
  formatCallNumber,
  parseCallNumber,
} from '../../src/lib/callNumber';

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

describe('callNumber.ts deterministic formatting & parsing', () => {
  it('formats and parses CAT, LOOP, STK, and REC call numbers with UTC Unix epoch', () => {
    const cat = formatCallNumber({
      drawer: 'CAT',
      isoDate: '2026-12-12',
      code: 'VELA',
    });
    expect(cat).toBe('CAT 2026.12.12 .VELA');

    const catMeta = parseCallNumber(cat);
    expect(catMeta).toMatchObject({
      callNumber: 'CAT 2026.12.12 .VELA',
      anchorId: 'cat-2026-12-12-vela',
      drawer: 'CAT',
      isoDate: '2026-12-12',
      unixEpoch: 1797033600,
      code: 'VELA',
    });
    expect(catMeta.tooltip).toContain('ISO 2026-12-12');
    expect(catMeta.tooltip).toContain('UTC Unix 1797033600');

    const loop = formatCallNumber({
      drawer: 'LOOP',
      isoDate: '2026-04-01',
      code: 'TRP-CI',
    });
    expect(loop).toBe('LOOP 2026.04 .TRP-CI');

    const loopMeta = parseCallNumber(loop);
    expect(loopMeta.isoDate).toBe('2026-04-01');
    expect(loopMeta.unixEpoch).toBe(
      Math.floor(Date.UTC(2026, 3, 1, 0, 0, 0) / 1000)
    );

    const stk = buildCallNumberMetadata({
      drawer: 'STK',
      isoDate: '2026-12-12',
      code: 'VDI-01',
      includeDay: true,
    });
    expect(stk.callNumber).toBe('STK 2026.12.12 .VDI-01');
    expect(stk.unixEpoch).toBe(1797033600);
  });

  it('rejects malformed dates, invalid calendar dates, and lowercase slugs', () => {
    expect(() =>
      formatCallNumber({
        drawer: 'LOOP',
        isoDate: '2026-02-30',
        code: 'TRP-CI',
      })
    ).toThrow();

    expect(() =>
      formatCallNumber({
        drawer: 'STK',
        isoDate: '2026-12-12',
        code: 'lowercase',
      })
    ).toThrow();

    expect(() => parseCallNumber('STK 2026.02.30 .BAD')).toThrow();
    expect(() => parseCallNumber('DEWEY 813.54 .FAKE')).toThrow();
  });
});

describe('NDA & privacy guardrails across src/content and public', () => {
  it('contains no personal phone numbers or AI mockup filenames', () => {
    const contentFiles = walkFiles(join(process.cwd(), 'src/content'));
    const publicFiles = walkFiles(join(process.cwd(), 'public'));
    const allFiles = [...contentFiles, ...publicFiles];

    const forbiddenPhonePatterns = [
      /\(\d{3}\)\s*\d{3}[-.\s]\d{4}/,
      /\b\d{3}[-.]\d{3}[-.]\d{4}\b/,
      /tel:/i,
      /"phone"\s*:/i,
      /^phone\s*:/im,
    ];
    const forbiddenAssetPattern = /(watermarked_img|ai-generated)/i;

    for (const file of allFiles) {
      const text = readFileSync(file, 'utf8');
      for (const pattern of forbiddenPhonePatterns) {
        expect(text, `Phone pattern ${pattern} leaked in ${file}`).not.toMatch(
          pattern
        );
      }
      if (!file.endsWith('src/content/config.ts')) {
        expect(text, `Forbidden AI asset leaked in ${file}`).not.toMatch(
          forbiddenAssetPattern
        );
      }
    }
  });
});
