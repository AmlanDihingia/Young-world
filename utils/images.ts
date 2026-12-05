/**
 * Converts Google Drive sharing URLs into direct embeddable image URLs.
 * Leaves Supabase Storage and other standard image URLs untouched.
 */
export function resolveImageUrl(url?: string | null, width = 1200): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.includes('drive.google.com')) {
    const pathMatch = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (pathMatch?.[1]) {
      return `https://lh3.googleusercontent.com/d/${pathMatch[1]}=w${width}`;
    }

    try {
      const parsed = new URL(trimmed);
      const idParam = parsed.searchParams.get('id');
      if (idParam) {
        return `https://lh3.googleusercontent.com/d/${idParam}=w${width}`;
      }
    } catch {
      const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (idMatch?.[1]) {
        return `https://lh3.googleusercontent.com/d/${idMatch[1]}=w${width}`;
      }
    }
  }

  return trimmed;
}
