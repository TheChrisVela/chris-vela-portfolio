import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function collectFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (/\.(astro|html|css|ts|js|json|md|txt)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

describe('Portfolio privacy, domain, and asset guardrails', () => {
  it('configures public/CNAME for chris.vela.email', () => {
    const cname = readFileSync(join(process.cwd(), 'public', 'CNAME'), 'utf8').trim();
    expect(cname).toBe('chris.vela.email');
  });

  it('contains zero phone numbers, tel: links, blog routes, or external image URLs in src/ and dist/', () => {
    const files = [
      ...collectFiles(join(process.cwd(), 'src')),
      ...collectFiles(join(process.cwd(), 'dist')),
    ];
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      expect(content, `Phone number leak in ${file}`).not.toMatch(/443[-.\s]?617[-.\s]?1959/);
      expect(content, `tel: link leak in ${file}`).not.toMatch(/href=["']tel:/i);
      expect(content, `Blog/Stacks leak in ${file}`).not.toMatch(/the\s+stacks|\/blog\/|\/spike\//i);
      expect(content, `External image URL in ${file}`).not.toMatch(/<img[^>]+src=["']https?:\/\//i);
    }
  });
});
