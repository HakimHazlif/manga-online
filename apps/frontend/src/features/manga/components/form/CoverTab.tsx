'use client';

import Image from 'next/image';
import { DragEvent, useId, useState } from 'react';
import { LuImagePlus, LuTrash2, LuUndo2 } from 'react-icons/lu';
import { COVER_IMAGE_TYPES, useCoverDraft } from '../../hooks/useCoverDraft';

type CoverTabProps = {
  draft: ReturnType<typeof useCoverDraft>;
  /** The cover the manga has now (edit only). */
  storedCoverUrl?: string;
  disabled?: boolean;
};

const CoverTab = ({
  draft,
  storedCoverUrl,
  disabled = false,
}: CoverTabProps) => {
  const inputId = useId();
  const hintId = useId();
  const [isFileOver, setIsFileOver] = useState(false);
  const { file, previewUrl, removed, select, remove, undoRemove } = draft;

  const shownUrl = previewUrl ?? (removed ? undefined : storedCoverUrl);
  const canRemove = Boolean(file) || (Boolean(storedCoverUrl) && !removed);

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsFileOver(false);
    if (!disabled && e.dataTransfer.files.length) select(e.dataTransfer.files);
  };

  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-1 block text-sm font-medium text-color-2">
        الغلاف
      </legend>
      <p id={hintId} className="mb-3 text-sm text-color-4">
        صورة واحدة فقط. تُحوَّل تلقائيا إلى WebP عند الحفظ.
      </p>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-56 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-2">
          {shownUrl ? (
            <Image
              src={shownUrl}
              alt="معاينة الغلاف"
              width={160}
              height={224}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="px-2 text-center text-sm text-color-4">
              {removed ? 'سيُحذف الغلاف عند الحفظ' : 'لا يوجد غلاف'}
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <label
            htmlFor={inputId}
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes('Files')) return;
              e.preventDefault();
              setIsFileOver(true);
            }}
            onDragLeave={() => setIsFileOver(false)}
            onDrop={handleDrop}
            className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-within:outline-2 focus-within:outline-primary-400 ${
              isFileOver
                ? 'border-primary-500 bg-primary-500/10'
                : 'border-color-5 hover:bg-surface-hover'
            }`}
          >
            <LuImagePlus
              size={28}
              className="text-color-4"
              aria-hidden="true"
            />
            <span className="font-medium text-color-2">
              {file || storedCoverUrl ? 'استبدال الغلاف' : 'اختر صورة الغلاف'}
            </span>
            <span className="text-sm text-color-4">
              اسحب الصورة هنا أو اضغط للاختيار (JPG, PNG, WEBP حتى 10MB)
            </span>
            <input
              id={inputId}
              type="file"
              accept={COVER_IMAGE_TYPES.join(',')}
              aria-describedby={hintId}
              className="sr-only"
              onChange={(e) => {
                if (e.target.files) select(e.target.files);
                // Lets the same file be picked again after a removal.
                e.target.value = '';
              }}
            />
          </label>

          {file && (
            <p className="truncate text-sm text-color-3" dir="ltr">
              {file.name}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {canRemove && (
              <button
                type="button"
                onClick={() => remove(Boolean(storedCoverUrl))}
                className="flex cursor-pointer items-center gap-1 rounded-md border border-color-5 px-3 py-1.5 text-sm text-red-600 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
              >
                <LuTrash2 aria-hidden="true" />
                {file ? 'إلغاء الصورة المختارة' : 'حذف الغلاف'}
              </button>
            )}
            {removed && (
              <button
                type="button"
                onClick={undoRemove}
                className="flex cursor-pointer items-center gap-1 rounded-md border border-color-5 px-3 py-1.5 text-sm text-color-2 hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400"
              >
                <LuUndo2 aria-hidden="true" />
                تراجع عن الحذف
              </button>
            )}
          </div>
        </div>
      </div>
    </fieldset>
  );
};

export default CoverTab;
