'use client';

import FormActions from '@/components/ui/buttons/FormActions';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import InputField from '@/components/ui/inputs/InputField';
import Spinner from '@/components/ui/loading/Spinner';
import PanelMessage from '@/features/dashboard/components/PanelMessage';
import { Form, Formik } from 'formik';
import { useId } from 'react';
import {
  ManagedChapter,
  ManagedPage,
  PageDraft,
  PageOrderEntry,
  UpdateChapterBody,
} from '../types/chapterManagement';
import { getStoredPageImageURL } from '@/features/page/utils/getPageImageUrl';
import {
  ChapterFormData,
  createChapterSchema,
  updateChapterSchema,
} from '../schema/chapter.schema';
import { useChapterMutations } from '../hooks/useChapterMutations';
import { usePageDrafts } from '../hooks/usePageDrafts';
import MangaPicker from './MangaPicker';
import PagesEditor from './PagesEditor';
import { useChapterPages } from '../hooks/useMyChapters';

const NO_PAGES_ERROR = 'أضف صفحة واحدة على الأقل';

const toDraft = (chapter: ManagedChapter, page: ManagedPage): PageDraft => ({
  key: page.id,
  kind: 'existing',
  id: page.id,
  src: page.external
    ? page.image
    : getStoredPageImageURL(chapter.manga.slug, chapter.slug, page.image),
});

/** Only the fields that changed; cleared optional fields become `null`. */
const toUpdateBody = (
  chapter: ManagedChapter,
  values: ChapterFormData,
): UpdateChapterBody => {
  const body: UpdateChapterBody = {};
  const name = values.name?.trim() || null;
  const volume = values.volume ? Number(values.volume) : null;
  const number = Number(values.number);

  if (values.slug !== chapter.slug) body.slug = values.slug;
  if (number !== Number(chapter.number)) body.number = number;
  if (name !== (chapter.name || null)) body.name = name;
  if (volume !== chapter.volume) body.volume = volume;

  return body;
};

type ChapterFormProps = {
  chapter?: ManagedChapter;
  initialPages?: PageDraft[];
  canAddToAnyManga: boolean;
  onClose: () => void;
};

const ChapterForm = ({
  chapter,
  initialPages = [],
  canAddToAnyManga,
  onClose,
}: ChapterFormProps) => {
  const { create, save } = useChapterMutations();
  const { pages, addFiles, remove, move } = usePageDrafts(initialPages);
  const isSaving = create.isPending || save.isPending;
  const submitLabel = chapter ? 'حفظ التعديلات' : 'إضافة';

  const initialValues: ChapterFormData = {
    mangaId: chapter?.mangaId ?? '',
    number: chapter ? String(chapter.number) : '',
    slug: chapter?.slug ?? '',
    name: chapter?.name ?? '',
    volume: chapter?.volume ? String(chapter.volume) : '',
  };

  const pagesChanged =
    pages.length !== initialPages.length ||
    pages.some((page, index) => page.key !== initialPages[index].key);

  const handleSubmit = (values: ChapterFormData) => {
    // The editor shows the error once the form has been submitted.
    if (pages.length === 0) return;

    const newFiles = pages.flatMap((page) =>
      page.kind === 'new' ? [page.file] : [],
    );

    if (!chapter) {
      create.mutate(
        {
          mangaId: values.mangaId,
          slug: values.slug,
          number: Number(values.number),
          name: values.name?.trim() || undefined,
          volume: values.volume ? Number(values.volume) : undefined,
          images: newFiles,
        },
        { onSuccess: onClose },
      );
      return;
    }

    const body = toUpdateBody(chapter, values);
    const hasFieldChanges = Object.keys(body).length > 0;

    if (!hasFieldChanges && !pagesChanged) {
      onClose();
      return;
    }

    let upload = 0;
    const order: PageOrderEntry[] = pages.map((page) =>
      page.kind === 'existing' ? { id: page.id } : { upload: upload++ },
    );

    save.mutate(
      {
        update: hasFieldChanges ? { id: chapter.id, body } : undefined,
        pages: pagesChanged
          ? { chapterId: chapter.id, order, images: newFiles }
          : undefined,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={chapter ? updateChapterSchema : createChapterSchema}
      onSubmit={handleSubmit}
    >
      {({ submitCount }) => (
        <Form className="flex flex-col gap-4 text-sm" noValidate>
          {!chapter && <MangaPicker canAddToAnyManga={canAddToAnyManga} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              id="number"
              label="رقم الفصل"
              type="text"
              inputMode="decimal"
              placeholder="12 أو 12.5"
              dir="ltr"
              autoFocus={!!chapter}
            />
            <InputField
              id="slug"
              label="المعرّف في الرابط (slug)"
              type="text"
              placeholder="chapter-12"
              dir="ltr"
            />
            <InputField
              id="name"
              label="العنوان (اختياري)"
              type="text"
              placeholder="عنوان الفصل"
              maxLength={250}
            />
            <InputField
              id="volume"
              label="المجلد (اختياري)"
              type="text"
              inputMode="numeric"
              placeholder="3"
              dir="ltr"
            />
          </div>

          <PagesEditor
            pages={pages}
            onAdd={addFiles}
            onRemove={remove}
            onMove={move}
            disabled={isSaving}
            pending={isSaving}
            error={
              submitCount > 0 && pages.length === 0 ? NO_PAGES_ERROR : undefined
            }
          />

          <FormActions
            submitLabel={submitLabel}
            isPending={isSaving}
            onClose={onClose}
          />
        </Form>
      )}
    </Formik>
  );
};

/** Loads the chapter's current pages before the edit form mounts. */
const EditChapterForm = ({
  chapter,
  onClose,
}: {
  chapter: ManagedChapter;
  onClose: () => void;
}) => {
  const { data, isLoading, isError, refetch } = useChapterPages(chapter.id);

  if (isLoading)
    return (
      <div className="flex justify-center py-10" role="status">
        <Spinner size={30} />
        <span className="sr-only">جار تحميل الصفحات</span>
      </div>
    );

  if (isError || !data)
    return (
      <PanelMessage
        message="تعذر تحميل صفحات الفصل"
        onRetry={() => refetch()}
      />
    );

  return (
    <ChapterForm
      chapter={chapter}
      initialPages={data.map((page) => toDraft(chapter, page))}
      canAddToAnyManga={false}
      onClose={onClose}
    />
  );
};

type ChapterFormDialogProps = {
  chapter?: ManagedChapter;
  canAddToAnyManga: boolean;
  onClose: () => void;
};

const ChapterFormDialog = ({
  chapter,
  canAddToAnyManga,
  onClose,
}: ChapterFormDialogProps) => {
  const titleId = useId();

  return (
    <Backdrop onClose={onClose}>
      <Popup
        width="w-full max-w-4xl"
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
            {chapter ? (
              <>
                تعديل الفصل <bdi>{chapter.number}</bdi> —{' '}
                <bdi>{chapter.manga.name}</bdi>
              </>
            ) : (
              'إضافة فصل جديد'
            )}
          </h2>

          {chapter ? (
            <EditChapterForm chapter={chapter} onClose={onClose} />
          ) : (
            <ChapterForm
              canAddToAnyManga={canAddToAnyManga}
              onClose={onClose}
            />
          )}
        </div>
      </Popup>
    </Backdrop>
  );
};

export default ChapterFormDialog;
