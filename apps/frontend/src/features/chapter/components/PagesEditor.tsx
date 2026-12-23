'use client';

import { DragEvent, useId, useState } from 'react';
import {
  LuChevronLeft,
  LuChevronRight,
  LuImagePlus,
  LuTrash2,
} from 'react-icons/lu';
import ProgressBar from '@/components/ui/loading/ProgressBar';
import { useSimulatedProgress } from '@/hooks/useSimulatedProgress';
import { PageDraft } from '../types/chapterManagement';
import { PAGE_IMAGE_TYPES } from '../hooks/usePageDrafts';

const ICON_BUTTON =
  'flex size-8 cursor-pointer items-center justify-center rounded-md bg-surface-1/90 text-color-2 shadow-sm transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-40';

type PagesEditorProps = {
  pages: PageDraft[];
  onAdd: (files: FileList) => void;
  onRemove: (key: string) => void;
  onMove: (from: number, to: number) => void;
  disabled?: boolean;
  /** The pages are being sent to the server: every image shows a (simulated) progress bar. */
  pending?: boolean;
  error?: string;
};

const PagesEditor = ({
  pages,
  onAdd,
  onRemove,
  onMove,
  disabled = false,
  pending = false,
  error,
}: PagesEditorProps) => {
  const progress = useSimulatedProgress(pending);
  const inputId = useId();
  const hintId = useId();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [isFileOver, setIsFileOver] = useState(false);

  const isFileDrag = (e: DragEvent) => e.dataTransfer.types.includes('Files');

  const handleZoneDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsFileOver(false);
    if (!disabled && e.dataTransfer.files.length) onAdd(e.dataTransfer.files);
  };

  const handlePageDrop = (index: number) => (e: DragEvent<HTMLLIElement>) => {
    e.preventDefault();
    if (isFileDrag(e)) {
      if (!disabled) onAdd(e.dataTransfer.files);
    } else if (dragIndex !== null) {
      onMove(dragIndex, index);
    }
    setDragIndex(null);
  };

  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-1 block text-sm font-medium text-color-2">
        الصفحات <span className="text-color-4">({pages.length})</span>
      </legend>
      <p id={hintId} className="mb-2 text-sm text-color-4">
        رتّب الصفحات بالسحب أو بالأسهم. ترقيم الصفحات يتبع ترتيبها دائما.
      </p>

      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          if (!isFileDrag(e)) return;
          e.preventDefault();
          setIsFileOver(true);
        }}
        onDragLeave={() => setIsFileOver(false)}
        onDrop={handleZoneDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-within:outline-2 focus-within:outline-primary-400 ${
          isFileOver
            ? 'border-primary-500 bg-primary-500/10'
            : 'border-color-5 hover:bg-surface-hover'
        } ${error ? 'border-red-500' : ''}`}
      >
        <LuImagePlus
          size={26}
          className="text-primary-500"
          aria-hidden="true"
        />
        <span className="font-semibold">أضف صور الصفحات</span>
        <span className="text-sm text-color-4">
          اسحبها إلى هنا أو انقر للاختيار — JPG, PNG, WEBP حتى 10MB
        </span>
        <input
          id={inputId}
          type="file"
          accept={PAGE_IMAGE_TYPES.join(',')}
          multiple
          className="sr-only"
          aria-describedby={hintId}
          onChange={(e) => {
            if (e.target.files?.length) onAdd(e.target.files);
            // Allow picking the same files again.
            e.target.value = '';
          }}
        />
      </label>

      {error && (
        <p className="mt-1 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {pages.length > 0 && (
        <ol className="mt-3 grid grid-cols-2 gap-3 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5">
          {pages.map((page, index) => {
            const number = index + 1;

            return (
              <li
                key={page.key}
                draggable={!disabled}
                onDragStart={() => setDragIndex(index)}
                onDragEnd={() => setDragIndex(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handlePageDrop(index)}
                className={`relative overflow-hidden rounded-lg border bg-surface-2 ${
                  dragIndex === index
                    ? 'border-primary-500 opacity-50'
                    : 'border-color-6/30'
                } ${disabled ? '' : 'cursor-grab active:cursor-grabbing'}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- blob: previews */}
                <img
                  src={page.src}
                  alt={`الصفحة ${number}`}
                  loading="lazy"
                  draggable={false}
                  className="aspect-2/3 w-full object-cover"
                />

                {pending && (
                  <ProgressBar
                    value={progress}
                    label={`جار إرسال الصفحة ${number}`}
                    className="absolute inset-x-0 top-0"
                  />
                )}

                <span className="absolute inset-s-1.5 top-3 rounded-md bg-black/70 px-2 py-0.5 text-sm font-bold text-white">
                  <bdi>{number}</bdi>
                </span>
                {page.kind === 'new' && (
                  <span className="absolute inset-e-1.5 top-3 rounded-md bg-primary-500 px-1.5 py-0.5 text-xs font-semibold text-white">
                    جديدة
                  </span>
                )}

                <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => onMove(index, index - 1)}
                      disabled={index === 0}
                      aria-label={`نقل الصفحة ${number} إلى الأمام`}
                      className={ICON_BUTTON}
                    >
                      <LuChevronRight aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMove(index, index + 1)}
                      disabled={index === pages.length - 1}
                      aria-label={`نقل الصفحة ${number} إلى الخلف`}
                      className={ICON_BUTTON}
                    >
                      <LuChevronLeft aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(page.key)}
                    aria-label={`إزالة الصفحة ${number}`}
                    className={`${ICON_BUTTON} text-red-600 hover:bg-red-500/10`}
                  >
                    <LuTrash2 aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </fieldset>
  );
};

export default PagesEditor;
