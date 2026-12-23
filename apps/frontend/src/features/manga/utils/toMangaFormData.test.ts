import { toMangaFormData } from './toMangaFormData';

describe('toMangaFormData', () => {
  it('leaves undefined fields out and keeps empty strings (they clear a field)', () => {
    const body = toMangaFormData({ name: 'A', author: '', typeId: undefined });

    expect(body.get('name')).toBe('A');
    expect(body.get('author')).toBe('');
    expect(body.has('typeId')).toBe(false);
  });

  it('sends the categories as one JSON field, even when the list is empty', () => {
    expect(toMangaFormData({ categoryIds: [] }).get('categoryIds')).toBe('[]');
    expect(
      toMangaFormData({ categoryIds: ['a', 'b'] }).get('categoryIds'),
    ).toBe('["a","b"]');
  });

  it('sends the cover file, or cover=false to remove it', () => {
    const file = new File(['x'], 'cover.png', { type: 'image/png' });

    expect(toMangaFormData({ cover: file }).get('cover')).toBeInstanceOf(File);
    expect(toMangaFormData({ removeCover: true }).get('cover')).toBe('false');
    expect(
      toMangaFormData({ cover: file, removeCover: true }).get('cover'),
    ).toBeInstanceOf(File);
  });

  it('sends booleans as text', () => {
    const body = toMangaFormData({ hot: false, caution: true });

    expect(body.get('hot')).toBe('false');
    expect(body.get('caution')).toBe('true');
  });
});
