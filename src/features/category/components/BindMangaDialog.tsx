'use client';

import { CancelButton } from '@/components/ui/buttons/CancelButton';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import Spinner from '@/components/ui/loading/Spinner';
import { MIN_SEARCH_LENGTH } from '@/features/dashboard/utils/listParams';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { getCoverUrlFormat } from '@/features/manga/utils/getCoverUrlFormat';
import Image from 'next/image';
import { useId, useState } from 'react';
import { LuLink, LuSearch } from 'react-icons/lu';
import { useCategoryMangaMutations } from '../hooks/useCategoryMangaMutations';
import { useUnboundManga } from '../hooks/useCategoryManga';

type BindMangaDialogProps = {
  categoryId: string;
  categoryName: string;
  onClose: () => void;
};

/**
 * A popup with a searchable list of the manga that are not in the category
 * yet. Its search and page are local: they must not touch the URL of the
 * list behind it.
 */
const BindMangaDialog = ({
  categoryId,
  categoryName,
  onClose,
}: BindMangaDialogProps) => {
  const titleId = useId();
  const searchId = useId();
  const [text, setText] = useState('');
  const [pageState, setPageState] = useState({ search: '', page: 1 });
  const search = useDebouncedValue(text.trim(), 400);
  // A new search starts on the first page, without an effect.
  const page = pageState.search === search ? pageState.page : 1;
  const { data, isLoading, isError, refetch } = useUnboundManga(categoryId, {
    search,
    page,
  });
  const { bind } = useCategoryMangaMutations(categoryId);

  const mangaList = data?.data ?? [];
  const totalPages = data?.pagination.pages ?? 0;
  const pendingId = bind.isPending ? bind.variables : undefined;
  const goTo = (next: number) => setPageState({ search, page: next });

  const renderList = () => {
    if (isLoading)
      return (
        <div className="flex justify-center py-8" role="status">
          <Spinner size={30} />
          <span className="sr-only">جار التحميل</span>
        </div>
      );

    if (isError)
      return (
        <div className="py-8 text-center text-sm" role="alert">
          <p className="text-color-4">تعذر تحميل المانجا</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 cursor-pointer text-primary-600 underline focus-visible:outline-2 focus-visible:outline-primary-400"
          >
            إعادة المحاولة
          </button>
        </div>
      );

    if (mangaList.length === 0)
      return (
        <p className="py-8 text-center text-sm text-color-4" role="status">
          لا توجد مانجا غير مرتبطة بهذا التصنيف مطابقة للبحث
        </p>
      );

    return (
      <ul className="space-y-1">
        {mangaList.map(({ id, name, slug }) => (
          <li
            key={id}
            className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-hover"
          >
            <Image
              src={getCoverUrlFormat(slug)}
              alt=""
              width={36}
              height={52}
              className="h-13 w-9 shrink-0 rounded-md bg-surface-2 object-cover"
            />
            <span className="min-w-0 flex-1 truncate font-semibold">
              <bdi>{name}</bdi>
            </span>
            <button
              type="button"
              onClick={() => bind.mutate(id)}
              disabled={bind.isPending}
              aria-label={`ربط ${name} بالتصنيف`}
              className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-primary-500 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pendingId === id ? (
                <Spinner size={16} color="text-white" />
              ) : (
                <LuLink aria-hidden="true" />
              )}
              ربط
            </button>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Backdrop onClose={onClose}>
      <Popup
        width="w-full max-w-lg"
        padding="p-4 sm:p-6"
        className="max-h-[90vh] overflow-y-auto"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose();
          }}
        >
          <h2 id={titleId} className="mb-1 text-xl font-bold">
            إضافة مانجا إلى التصنيف
          </h2>
          <p className="mb-4 text-sm text-color-4">
            التصنيف: <bdi>{categoryName}</bdi>
          </p>

          <label htmlFor={searchId} className="mb-1 block text-xs text-color-4">
            بحث
          </label>
          <div className="relative mb-4">
            <LuSearch
              aria-hidden="true"
              className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-color-5"
            />
            <input
              id={searchId}
              type="search"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="الاسم أو الرابط أو الأسماء الأخرى"
              autoFocus
              className="w-full rounded-lg border border-color-6/30 bg-surface-2 py-2 ps-9 pe-3 text-sm text-color-1 placeholder:text-color-5 focus-visible:outline-2 focus-visible:outline-primary-400"
            />
          </div>
          {text.trim().length > 0 && text.trim().length < MIN_SEARCH_LENGTH && (
            <p className="-mt-2 mb-3 text-xs text-color-4">
              اكتب حرفين على الأقل للبحث
            </p>
          )}

          {renderList()}

          {totalPages > 1 && (
            <nav
              aria-label="صفحات المانجا"
              className="mt-3 flex items-center justify-center gap-3 text-sm"
            >
              <button
                type="button"
                onClick={() => goTo(page - 1)}
                disabled={page <= 1}
                className="cursor-pointer rounded-lg px-3 py-1.5 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                السابق
              </button>
              <span aria-live="polite">
                <bdi>
                  {page} / {totalPages}
                </bdi>
              </span>
              <button
                type="button"
                onClick={() => goTo(page + 1)}
                disabled={page >= totalPages}
                className="cursor-pointer rounded-lg px-3 py-1.5 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-primary-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                التالي
              </button>
            </nav>
          )}

          <div className="mt-4 flex justify-end">
            <CancelButton onClose={onClose} />
          </div>
        </div>
      </Popup>
    </Backdrop>
  );
};

export default BindMangaDialog;
