import { ImageLoaderConfig } from '@angular/common';

const DEFAULT_WIDTH = 800;

/** Maps an image name and width to one of the pre-sized files in `public/assets/images`. */
export function responsiveImageUrl({ src, width = DEFAULT_WIDTH }: ImageLoaderConfig): string {
  return `/assets/images/${src}-${width}.avif`;
}
