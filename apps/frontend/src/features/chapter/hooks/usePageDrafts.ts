import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { PageDraft } from '../types/chapterManagement';

// Mirrors the backend ImageUploader and CreateChapterDto limits.
export const PAGE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_PAGE_IMAGE_SIZE = 10 * 1024 * 1024;
export const MAX_CHAPTER_PAGES = 500;

const isValidImage = (file: File) =>
  PAGE_IMAGE_TYPES.includes(file.type) && file.size <= MAX_PAGE_IMAGE_SIZE;

/**
 * Local page list for the chapter editor. Nothing is sent to the server
 * until the form is saved; new images are previewed through object URLs.
 */
export const usePageDrafts = (initialPages: PageDraft[] = []) => {
  const [pages, setPages] = useState<PageDraft[]>(initialPages);
  const objectUrls = useRef(new Set<string>());
  const nextKey = useRef(0);

  // Release every preview URL when the editor closes.
  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const addFiles = (files: FileList | File[]) => {
    const all = Array.from(files);
    const valid = all.filter(isValidImage);
    const room = MAX_CHAPTER_PAGES - pages.length;
    const accepted = valid.slice(0, Math.max(room, 0));

    if (valid.length < all.length)
      toast.error('بعض الملفات ليست صورا صالحة (JPG, PNG, WEBP حتى 10MB)');
    if (accepted.length < valid.length)
      toast.error(`لا يمكن أن يتجاوز الفصل ${MAX_CHAPTER_PAGES} صفحة`);
    if (accepted.length === 0) return;

    // Natural sort, so "2.jpg" comes before "10.jpg".
    accepted.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true }),
    );

    const drafts: PageDraft[] = accepted.map((file) => {
      const src = URL.createObjectURL(file);
      objectUrls.current.add(src);
      nextKey.current += 1;
      return { key: `new-${nextKey.current}`, kind: 'new', file, src };
    });

    setPages((current) => [...current, ...drafts]);
  };

  const remove = (key: string) => {
    const page = pages.find((draft) => draft.key === key);

    if (page?.kind === 'new') {
      URL.revokeObjectURL(page.src);
      objectUrls.current.delete(page.src);
    }

    setPages((current) => current.filter((draft) => draft.key !== key));
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= pages.length) return;

    setPages((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  return { pages, addFiles, remove, move };
};
