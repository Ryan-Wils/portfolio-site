import { responsiveImageUrl } from './responsive-image';

describe('responsiveImageUrl', () => {
  it('points at the file for the requested width', () => {
    expect(responsiveImageUrl({ src: 'avernic', width: 480 })).toBe(
      '/assets/images/avernic-480.avif',
    );
  });

  it('falls back to the medium size when no width is given', () => {
    expect(responsiveImageUrl({ src: 'avernic' })).toBe('/assets/images/avernic-800.avif');
  });
});
