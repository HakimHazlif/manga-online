import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

// Mirrors the backend ImageUploader limits.
export const COVER_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_COVER_SIZE = 10 * 1024 * 1024;

/**
 * Local state of the single cover. Nothing is sent until the form is saved;
 * the new image is previewed through an object URL.
 */
export const useCoverDraft = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const objectUrl = useRef<string | null>(null);

  const release = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  };

  // Release the preview URL when the dialog closes.
  useEffect(() => release, []);

  const select = (files: FileList | File[]) => {
    const [image] = Array.from(files);
    if (!image) return;

    if (
      !COVER_IMAGE_TYPES.includes(image.type) ||
      image.size > MAX_COVER_SIZE
    ) {
      toast.error('الملف ليس صورة صالحة (JPG, PNG, WEBP حتى 10MB)');
      return;
    }

    release();
    objectUrl.current = URL.createObjectURL(image);
    setFile(image);
    setPreviewUrl(objectUrl.current);
    setRemoved(false);
  };

  /** Drops the picked image, or marks the stored cover for removal. */
  const remove = (hasStoredCover: boolean) => {
    release();
    setFile(null);
    setPreviewUrl(null);
    setRemoved(!file && hasStoredCover ? true : false);
  };

  /** Brings back the stored cover after a removal. */
  const undoRemove = () => setRemoved(false);

  return { file, previewUrl, removed, select, remove, undoRemove };
};

export type CoverDraft = ReturnType<typeof useCoverDraft>;
