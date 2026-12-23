'use client';

import { Category } from '@/features/category/types/category';
import { useFormikContext } from 'formik';
import { useId, useMemo, useState } from 'react';
import { LuPlus, LuSearch, LuX } from 'react-icons/lu';
import {
  CATEGORY_NAME_LENGTH,
  CATEGORY_SLUG_LENGTH,
  MangaFormData,
  SLUG_PATTERN,
} from '../../schema/manga.schema';

const FIELD_CLASS =
  'block w-full rounded-md border border-color-5 bg-surface-1 px-3 py-2 sm:text-base';

type CategoriesTabProps = {
  categories: Category[];
  isLoading: boolean;
  isError: boolean;
  /** Needs the `add_category` permission. */
  canAddCategory: boolean;
};

const CategoriesTab = ({
  categories,
  isLoading,
  isError,
  canAddCategory,
}: CategoriesTabProps) => {
  const searchId = useId();
  const nameId = useId();
  const slugId = useId();
  const { values, setFieldValue } = useFormikContext<MangaFormData>();
  const [filter, setFilter] = useState('');
  const [draftName, setDraftName] = useState('');
  const [draftSlug, setDraftSlug] = useState('');
  const [draftError, setDraftError] = useState('');

  const { categoryIds, newCategories } = values;
  const selected = useMemo(() => new Set(categoryIds), [categoryIds]);
  const visible = categories.filter(({ name }) =>
    name.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  const toggle = (id: string) =>
    setFieldValue(
      'categoryIds',
      selected.has(id)
        ? categoryIds.filter((current) => current !== id)
        : [...categoryIds, id],
    );

  const validateDraft = (name: string, slug: string): string => {
    if (
      name.length < CATEGORY_NAME_LENGTH.min ||
      name.length > CATEGORY_NAME_LENGTH.max
    )
      return `اسم التصنيف يجب أن يكون بين ${CATEGORY_NAME_LENGTH.min} و${CATEGORY_NAME_LENGTH.max} حرفا`;

    if (
      slug.length < CATEGORY_SLUG_LENGTH.min ||
      slug.length > CATEGORY_SLUG_LENGTH.max ||
      !SLUG_PATTERN.test(slug)
    )
      return 'المعرّف: أحرف إنجليزية صغيرة وأرقام تفصل بينها شرطة (-)';

    const taken = (list: { name: string; slug: string }[]): boolean =>
      list.some(
        (item) =>
          item.slug === slug || item.name.toLowerCase() === name.toLowerCase(),
      );

    if (taken(categories) || taken(newCategories))
      return 'يوجد تصنيف بهذا الاسم أو المعرّف. اختره من القائمة';

    return '';
  };

  const addNew = () => {
    const name = draftName.trim();
    const slug = draftSlug.trim();
    const error = validateDraft(name, slug);

    setDraftError(error);
    if (error) return;

    setFieldValue('newCategories', [...newCategories, { name, slug }]);
    setDraftName('');
    setDraftSlug('');
  };

  const removeNew = (slug: string) =>
    setFieldValue(
      'newCategories',
      newCategories.filter((category) => category.slug !== slug),
    );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label
          htmlFor={searchId}
          className="mb-1 block text-sm font-medium text-color-2"
        >
          التصنيفات{' '}
          <span className="text-color-4">
            ({categoryIds.length + newCategories.length} محدد)
          </span>
        </label>
        <div className="relative">
          <LuSearch
            aria-hidden="true"
            className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-color-4"
          />
          <input
            id={searchId}
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="ابحث في التصنيفات"
            className={`${FIELD_CLASS} ps-9`}
          />
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-color-4">جار تحميل التصنيفات...</p>
      ) : isError ? (
        <p role="alert" className="text-sm text-red-600">
          تعذر تحميل التصنيفات
        </p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-color-4">لا توجد تصنيفات مطابقة</p>
      ) : (
        <ul
          className="flex max-h-56 flex-wrap gap-2 overflow-y-auto"
          aria-label="التصنيفات الموجودة"
        >
          {visible.map(({ id, name }) => {
            const isSelected = selected.has(id);

            return (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggle(id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-primary-400 ${
                    isSelected
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : 'border-color-5 text-color-2 hover:bg-surface-hover'
                  }`}
                >
                  <bdi>{name}</bdi>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {canAddCategory && (
        <fieldset className="rounded-xl border border-color-5 p-3">
          <legend className="px-1 text-sm font-medium text-color-2">
            تصنيف جديد
          </legend>
          <p className="mb-2 text-sm text-color-4">
            يُنشأ التصنيف عند حفظ المانجا ويُربط بها.
          </p>

          {newCategories.length > 0 && (
            <ul
              className="mb-3 flex flex-wrap gap-2"
              aria-label="تصنيفات جديدة"
            >
              {newCategories.map(({ name, slug }) => (
                <li
                  key={slug}
                  className="flex items-center gap-1 rounded-full border border-dashed border-primary-500 py-1 ps-3 pe-1 text-sm text-primary-500"
                >
                  <bdi>{name}</bdi>
                  <button
                    type="button"
                    onClick={() => removeNew(slug)}
                    aria-label={`إزالة ${name}`}
                    className="flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-primary-500/10 focus-visible:outline-2 focus-visible:outline-primary-400"
                  >
                    <LuX aria-hidden="true" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label htmlFor={nameId} className="text-sm text-color-2">
                الاسم
              </label>
              <input
                id={nameId}
                type="text"
                value={draftName}
                maxLength={CATEGORY_NAME_LENGTH.max}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  addNew();
                }}
                className={FIELD_CLASS}
              />
            </div>
            <div>
              <label htmlFor={slugId} className="text-sm text-color-2">
                المعرّف (slug)
              </label>
              <input
                id={slugId}
                type="text"
                dir="ltr"
                value={draftSlug}
                maxLength={CATEGORY_SLUG_LENGTH.max}
                placeholder="action"
                onChange={(e) => setDraftSlug(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  addNew();
                }}
                className={FIELD_CLASS}
              />
            </div>
            <button
              type="button"
              onClick={addNew}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-md border border-primary-500 px-4 py-2.5 text-primary-500 hover:bg-primary-500/10 focus-visible:outline-2 focus-visible:outline-primary-400"
            >
              <LuPlus aria-hidden="true" />
              إضافة
            </button>
          </div>
          {draftError && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {draftError}
            </p>
          )}
        </fieldset>
      )}
    </div>
  );
};

export default CategoriesTab;
