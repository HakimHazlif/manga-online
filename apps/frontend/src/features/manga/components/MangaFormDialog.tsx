'use client';

import FormActions from '@/components/ui/buttons/FormActions';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import { useCategories } from '@/features/category/hooks/useCategories';
import { CategoryApiService } from '@/features/category/services/category.api.service';
import { Category } from '@/features/category/types/category';
import { useAllowedPermission } from '@/features/dashboard/hooks/useAllowedPermission';
import { Form, Formik, FormikErrors, FormikHelpers } from 'formik';
import { useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import { useCoverDraft } from '../hooks/useCoverDraft';
import { useMangaMutations } from '../hooks/useMangaMutations';
import {
  MangaFormData,
  MangaFormTab,
  TAB_FIELDS,
  mangaSchema,
} from '../schema/manga.schema';
import { CreateMangaPayload, Manga, UpdateMangaPayload } from '../types/manga';
import { getCoverUrlFormat } from '../utils/getCoverUrlFormat';
import CategoriesTab from './form/CategoriesTab';
import CoverTab from './form/CoverTab';
import DialogTabs, { DialogTab, panelId, tabId } from './form/DialogTabs';
import InfoTab from './form/InfoTab';
import SettingsTab from './form/SettingsTab';

type MangaFormDialogProps = {
  manga?: Manga;
  onClose: () => void;
};

const TABS: { id: MangaFormTab; label: string }[] = [
  { id: 'info', label: 'المعلومات' },
  { id: 'categories', label: 'التصنيفات' },
  { id: 'cover', label: 'الغلاف' },
  { id: 'settings', label: 'الإعدادات' },
];

const OPTIONAL_TEXT_KEYS = [
  'author',
  'artist',
  'otherNames',
  'releaseDate',
  'summary',
] as const;

const buildInitialValues = (manga?: Manga): MangaFormData => ({
  name: manga?.name ?? '',
  slug: manga?.slug ?? '',
  statusId: manga?.statusId ?? '',
  typeId: manga?.typeId ?? '',
  author: manga?.author ?? '',
  artist: manga?.artist ?? '',
  otherNames: manga?.otherNames ?? '',
  releaseDate: manga?.releaseDate ?? '',
  summary: manga?.summary ?? '',
  caution: Boolean(manga?.caution),
  hot: Boolean(manga?.hot),
  categoryIds: manga?.categories?.map(({ id }) => id) ?? [],
  newCategories: [],
});

const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

type CoverChange = { file: File | null; removed: boolean };

/** Create: every filled field. Empty optional text is left out. */
const toCreatePayload = (
  values: MangaFormData,
  categoryIds: string[],
  cover: CoverChange,
  canManageHot: boolean,
): CreateMangaPayload => {
  const payload: CreateMangaPayload = {
    name: values.name.trim(),
    slug: values.slug.trim(),
    statusId: values.statusId,
    caution: values.caution,
  };

  OPTIONAL_TEXT_KEYS.forEach((key) => {
    const value = values[key]?.trim();
    if (value) payload[key] = value;
  });

  if (values.typeId) payload.typeId = values.typeId;
  if (categoryIds.length > 0) payload.categoryIds = categoryIds;
  if (canManageHot && values.hot) payload.hot = true;
  if (cover.file) payload.cover = cover.file;

  return payload;
};

/** Edit: only what changed. Cleared optional text is sent empty. */
const toUpdatePayload = (
  manga: Manga,
  values: MangaFormData,
  categoryIds: string[],
  cover: CoverChange,
  canManageHot: boolean,
): UpdateMangaPayload => {
  const payload: UpdateMangaPayload = {};
  const name = values.name.trim();
  const slug = values.slug.trim();

  if (name !== manga.name) payload.name = name;
  if (slug !== manga.slug) payload.slug = slug;
  if (values.statusId !== manga.statusId) payload.statusId = values.statusId;
  if (values.typeId !== (manga.typeId ?? '')) payload.typeId = values.typeId;
  if (values.caution !== Boolean(manga.caution))
    payload.caution = values.caution;
  if (canManageHot && values.hot !== Boolean(manga.hot))
    payload.hot = values.hot;

  OPTIONAL_TEXT_KEYS.forEach((key) => {
    const value = values[key]?.trim() ?? '';
    if (value !== (manga[key] ?? '')) payload[key] = value;
  });

  const storedIds = manga.categories?.map(({ id }) => id) ?? [];
  if (!sameIds(categoryIds, storedIds)) payload.categoryIds = categoryIds;

  if (cover.file) payload.cover = cover.file;
  else if (cover.removed) payload.removeCover = true;

  return payload;
};

const firstTabWithErrors = (
  errors: FormikErrors<MangaFormData>,
): MangaFormTab | undefined =>
  TABS.find(({ id }) =>
    TAB_FIELDS[id].some((field) =>
      Boolean(errors[field as keyof typeof errors]),
    ),
  )?.id;

/**
 * Moves to the first tab that holds an error when a submit is refused.
 * Formik counts the attempt before it has validated, so the jump waits for
 * the submit to end (`isSubmitting` goes back to false) with errors left.
 */
const JumpToInvalidTab = ({
  errors,
  isSubmitting,
  onJump,
}: {
  errors: FormikErrors<MangaFormData>;
  isSubmitting: boolean;
  onJump: (tab: MangaFormTab) => void;
}) => {
  const wasSubmitting = useRef(false);

  useEffect(() => {
    const refused = wasSubmitting.current && !isSubmitting;
    wasSubmitting.current = isSubmitting;
    if (!refused) return;

    const tab = firstTabWithErrors(errors);
    if (tab) onJump(tab);
  }, [isSubmitting, errors, onJump]);

  return null;
};

const MangaFormDialog = ({ manga, onClose }: MangaFormDialogProps) => {
  const titleId = useId();
  const tabsPrefix = useId();
  const isEdit = !!manga;
  const [activeTab, setActiveTab] = useState<MangaFormTab>('info');
  const [isCreatingCategories, setIsCreatingCategories] = useState(false);
  // Categories created by an earlier attempt, so a retry does not repeat them.
  const createdCategories = useRef(new Map<string, Category>());

  const { create, update } = useMangaMutations();
  const cover = useCoverDraft();
  const { isAllowed: canAddCategory } = useAllowedPermission('add_category');
  const { isAllowed: canManageHot } = useAllowedPermission('manage_hot_manga');
  const {
    data: fetchedCategories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useCategories();

  const isSaving = create.isPending || update.isPending || isCreatingCategories;
  const submitLabel = isEdit ? 'حفظ التعديلات' : 'إضافة';

  // The manga's own categories stay selectable even if the list failed to load.
  const categories = [
    ...fetchedCategories,
    ...(manga?.categories ?? []).filter(
      ({ id }) => !fetchedCategories.some((category) => category.id === id),
    ),
  ];

  const storedCoverUrl = manga?.cover
    ? `${getCoverUrlFormat(manga.slug)}?v=${Date.parse(String(manga.updatedAt)) || 0}`
    : undefined;

  /**
   * Creates the pending categories one by one. A category that was created
   * moves from `newCategories` to `categoryIds` at once, so if a later one
   * fails the user can fix it and save again without duplicates.
   */
  const createPendingCategories = async (
    values: MangaFormData,
    helpers: FormikHelpers<MangaFormData>,
  ): Promise<string[] | null> => {
    const ids = [...values.categoryIds];
    const pending = [...values.newCategories];

    for (const { name, slug } of values.newCategories) {
      try {
        const category =
          createdCategories.current.get(slug) ??
          (await CategoryApiService.create({ name, slug }));

        createdCategories.current.set(slug, category);
        ids.push(category.id);
        pending.splice(
          pending.findIndex((item) => item.slug === slug),
          1,
        );
      } catch (error) {
        toast.error(
          error instanceof Error && error.message
            ? `تصنيف «${name}»: ${error.message}`
            : `فشل إضافة التصنيف «${name}»`,
        );
        helpers.setFieldValue('categoryIds', ids);
        helpers.setFieldValue('newCategories', pending);
        return null;
      }
    }

    helpers.setFieldValue('categoryIds', ids);
    helpers.setFieldValue('newCategories', pending);
    return ids;
  };

  const handleSubmit = async (
    values: MangaFormData,
    helpers: FormikHelpers<MangaFormData>,
  ) => {
    let categoryIds = values.categoryIds;

    if (values.newCategories.length > 0) {
      setIsCreatingCategories(true);
      const ids = await createPendingCategories(values, helpers);
      setIsCreatingCategories(false);

      if (!ids) return;
      categoryIds = ids;
    }

    const coverChange = { file: cover.file, removed: cover.removed };

    if (!manga) {
      create.mutate(
        toCreatePayload(values, categoryIds, coverChange, canManageHot),
        { onSuccess: onClose },
      );
      return;
    }

    const payload = toUpdatePayload(
      manga,
      values,
      categoryIds,
      coverChange,
      canManageHot,
    );

    if (Object.keys(payload).length === 0) {
      onClose();
      return;
    }

    update.mutate({ id: manga.id, payload }, { onSuccess: onClose });
  };

  return (
    <Backdrop onClose={onClose}>
      <Popup
        width="w-full max-w-2xl"
        padding="p-4 sm:p-6"
        className="max-h-[90vh] overflow-y-auto"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
          }}
        >
          <h2 id={titleId} className="mb-4 text-xl font-bold">
            {isEdit ? 'تعديل المانجا' : 'إضافة مانجا جديدة'}
          </h2>

          <Formik
            initialValues={buildInitialValues(manga)}
            validationSchema={mangaSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, submitCount, isSubmitting }) => {
              const tabs: DialogTab<MangaFormTab>[] = TABS.map(
                ({ id, label }) => ({
                  id,
                  label,
                  hasError:
                    submitCount > 0 &&
                    TAB_FIELDS[id].some((field) =>
                      Boolean(errors[field as keyof typeof errors]),
                    ),
                }),
              );

              return (
                <Form className="flex flex-col gap-4 text-sm" noValidate>
                  <JumpToInvalidTab
                    errors={errors}
                    isSubmitting={isSubmitting}
                    onJump={setActiveTab}
                  />

                  <DialogTabs
                    tabs={tabs}
                    active={activeTab}
                    onChange={setActiveTab}
                    idPrefix={tabsPrefix}
                  />

                  {/* Every panel stays mounted: values and drafts survive tab changes. */}
                  {TABS.map(({ id }) => (
                    <div
                      key={id}
                      role="tabpanel"
                      id={panelId(tabsPrefix, id)}
                      aria-labelledby={tabId(tabsPrefix, id)}
                      hidden={activeTab !== id}
                      className="min-h-72"
                    >
                      {id === 'info' && <InfoTab />}
                      {id === 'categories' && (
                        <CategoriesTab
                          categories={categories}
                          isLoading={categoriesLoading}
                          isError={categoriesError}
                          canAddCategory={canAddCategory}
                        />
                      )}
                      {id === 'cover' && (
                        <CoverTab
                          draft={cover}
                          storedCoverUrl={storedCoverUrl}
                          disabled={isSaving}
                        />
                      )}
                      {id === 'settings' && (
                        <SettingsTab canManageHot={canManageHot} />
                      )}
                    </div>
                  ))}

                  <FormActions
                    submitLabel={submitLabel}
                    isPending={isSaving}
                    onClose={onClose}
                  />
                </Form>
              );
            }}
          </Formik>
        </div>
      </Popup>
    </Backdrop>
  );
};

export default MangaFormDialog;
