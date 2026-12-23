import { getCoverUrlFormat } from './getCoverUrlFormat';

describe('getCoverUrlFormat', () => {
  it('points to the WebP cover the backend serves through the /img rewrite', () => {
    expect(getCoverUrlFormat('one-piece')).toBe(
      '/img/manga/one-piece/cover.webp',
    );
  });

  it('is a relative URL, so it never leaves the site origin', () => {
    expect(getCoverUrlFormat('x').startsWith('/')).toBe(true);
    expect(getCoverUrlFormat('x')).not.toMatch(/^https?:/);
  });
});
