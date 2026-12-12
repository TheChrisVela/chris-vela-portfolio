/**
 * Joins a site-relative path cleanly with Astro's configured BASE_URL
 * so links and public assets work on both root domains and subpath hosting.
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (normalizedPath === '/' && normalizedBase) {
    return `${normalizedBase}/`;
  }

  return `${normalizedBase}${normalizedPath}`;
}
