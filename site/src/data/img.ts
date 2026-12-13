// Shared <Picture> settings. AVIF is the smallest format but slow to encode, so the local preview
// (which converts images on request) serves WebP only; the published build includes AVIF too.
export const img = {
  formats: (import.meta.env.DEV ? ['webp'] : ['avif', 'webp']) as ('avif' | 'webp')[],
  fallbackFormat: 'jpg' as const,
};
