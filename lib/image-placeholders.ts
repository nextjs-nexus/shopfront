import 'server-only';
import placeholders from './image-placeholders.json';

// Props for next/image that show a blurred preview while a catalog image
// loads. The previews are generated with the images by
// scripts/generate-product-images.ts. Images without one (for example ones
// uploaded through the admin) load with no placeholder.
export function blurProps(src: string) {
  const blurDataURL = (placeholders as Record<string, string>)[src];

  return blurDataURL
    ? { placeholder: 'blur' as const, blurDataURL }
    : { placeholder: 'empty' as const };
}
