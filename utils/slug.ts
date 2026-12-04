export function normalizeSlug(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

