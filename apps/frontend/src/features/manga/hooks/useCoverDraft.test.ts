import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import {
  COVER_IMAGE_TYPES,
  MAX_COVER_SIZE,
  useCoverDraft,
} from './useCoverDraft';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

const createObjectURL = jest.fn();
const revokeObjectURL = jest.fn();
let urlCount = 0;

const image = (name = 'cover.png', type = 'image/png', size = 10) => {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('useCoverDraft', () => {
  beforeAll(() => {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    urlCount = 0;
    createObjectURL.mockImplementation(() => `blob:cover-${++urlCount}`);
  });

  it('mirrors the backend limits: JPG, PNG, WEBP up to 10MB', () => {
    expect(COVER_IMAGE_TYPES).toEqual([
      'image/jpeg',
      'image/png',
      'image/webp',
    ]);
    expect(MAX_COVER_SIZE).toBe(10 * 1024 * 1024);
  });

  it('starts empty', () => {
    const { result } = renderHook(() => useCoverDraft());

    expect(result.current.file).toBeNull();
    expect(result.current.previewUrl).toBeNull();
    expect(result.current.removed).toBe(false);
  });

  describe('select', () => {
    it.each(COVER_IMAGE_TYPES)('accepts %s and previews it', (type) => {
      const { result } = renderHook(() => useCoverDraft());
      const file = image('c', type);

      act(() => result.current.select([file]));

      expect(result.current.file).toBe(file);
      expect(result.current.previewUrl).toBe('blob:cover-1');
      expect(toast.error).not.toHaveBeenCalled();
    });

    it('accepts a file of exactly the maximum size', () => {
      const { result } = renderHook(() => useCoverDraft());

      act(() =>
        result.current.select([image('c', 'image/png', MAX_COVER_SIZE)]),
      );

      expect(result.current.file).not.toBeNull();
    });

    it.each([
      ['a GIF', image('a.gif', 'image/gif')],
      ['a PDF', image('a.pdf', 'application/pdf')],
      ['a file with no type', image('a', '')],
      ['a file over 10MB', image('a.png', 'image/png', MAX_COVER_SIZE + 1)],
    ])('refuses %s with a message and keeps the current state', (_, file) => {
      const { result } = renderHook(() => useCoverDraft());

      act(() => result.current.select([file]));

      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(result.current.file).toBeNull();
      expect(result.current.previewUrl).toBeNull();
      expect(createObjectURL).not.toHaveBeenCalled();
    });

    it('keeps the previous image when a new one is refused', () => {
      const { result } = renderHook(() => useCoverDraft());
      const first = image('first.png');
      act(() => result.current.select([first]));

      act(() => result.current.select([image('bad.gif', 'image/gif')]));

      expect(result.current.file).toBe(first);
      expect(result.current.previewUrl).toBe('blob:cover-1');
    });

    it('takes only the first file: a manga has one cover', () => {
      const { result } = renderHook(() => useCoverDraft());
      const first = image('first.png');

      act(() => result.current.select([first, image('second.png')]));

      expect(result.current.file).toBe(first);
      expect(createObjectURL).toHaveBeenCalledTimes(1);
    });

    it('ignores an empty selection', () => {
      const { result } = renderHook(() => useCoverDraft());

      act(() => result.current.select([]));

      expect(result.current.file).toBeNull();
      expect(toast.error).not.toHaveBeenCalled();
    });

    it('releases the previous preview when another image replaces it', () => {
      const { result } = renderHook(() => useCoverDraft());
      act(() => result.current.select([image('one.png')]));

      act(() => result.current.select([image('two.png')]));

      expect(revokeObjectURL).toHaveBeenCalledWith('blob:cover-1');
      expect(result.current.previewUrl).toBe('blob:cover-2');
    });

    it('cancels a pending removal of the stored cover', () => {
      const { result } = renderHook(() => useCoverDraft());
      act(() => result.current.remove(true));
      expect(result.current.removed).toBe(true);

      act(() => result.current.select([image()]));

      expect(result.current.removed).toBe(false);
    });
  });

  describe('remove', () => {
    it('marks the stored cover for removal when no new image was picked', () => {
      const { result } = renderHook(() => useCoverDraft());

      act(() => result.current.remove(true));

      expect(result.current.removed).toBe(true);
    });

    it('does not mark anything when the manga has no stored cover', () => {
      const { result } = renderHook(() => useCoverDraft());

      act(() => result.current.remove(false));

      expect(result.current.removed).toBe(false);
    });

    it('only drops the picked image and keeps the stored cover', () => {
      const { result } = renderHook(() => useCoverDraft());
      act(() => result.current.select([image()]));

      act(() => result.current.remove(true));

      expect(result.current.file).toBeNull();
      expect(result.current.previewUrl).toBeNull();
      expect(result.current.removed).toBe(false);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:cover-1');
    });
  });

  it('undoRemove brings back the stored cover', () => {
    const { result } = renderHook(() => useCoverDraft());
    act(() => result.current.remove(true));

    act(() => result.current.undoRemove());

    expect(result.current.removed).toBe(false);
  });

  it('releases the preview when the dialog closes (unmount)', () => {
    const { result, unmount } = renderHook(() => useCoverDraft());
    act(() => result.current.select([image()]));

    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:cover-1');
  });
});
