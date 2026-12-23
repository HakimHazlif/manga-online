import { getStoredPageImageURL } from './getPageImageUrl';

describe('getStoredPageImageURL', () => {
  it('points to the backend image folder through the /img rewrite', () => {
    expect(getStoredPageImageURL('one-piece', 'chapter-12', 'a1b2.webp')).toBe(
      '/img/manga/one-piece/chapter-12/a1b2.webp',
    );
  });

  it('is a same-origin path, so it never leaks to another host', () => {
    expect(getStoredPageImageURL('m', 'c', 'x.webp')).toMatch(/^\/img\//);
  });
});
