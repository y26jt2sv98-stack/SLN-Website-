// A blurred preview of a photo (src/data/placeholders.json, made by scripts/placeholders.py), shown as the background
// of a header photo so something appears the moment the page does. Looked up by the photo's file name.
import map from './placeholders.json';
const previews = map as Record<string, string>;
export function placeholder(photo?: ImageMetadata): string | undefined {
  if (!photo) return undefined;
  const stem = photo.src.split('?')[0].split('/').pop()!.split('.')[0];
  return previews[stem];
}
export const placeholderStyle = (photo?: ImageMetadata, position = '50% 50%') => {
  const p = placeholder(photo);
  return p ? `background-image:url(${p});background-size:cover;background-position:${position}` : undefined;
};
