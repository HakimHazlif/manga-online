'use client';

import InputField from '@/components/ui/inputs/InputField';
import Selector from '@/components/ui/inputs/Selector';
import TextArea from '@/components/ui/inputs/TextArea';
import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { useFormikContext } from 'formik';
import { MangaFormData } from '../../schema/manga.schema';

/** Matches the labels of the other inputs in the form. */
const SELECTOR_LABEL_CLASS = 'text-sm font-medium text-color-2 mb-1';

const InfoTab = () => {
  const {
    data: statuses = [],
    isLoading: statusesLoading,
    isAllowed: canReadStatuses,
  } = useMangaStatuses();
  const {
    data: types = [],
    isLoading: typesLoading,
    isError: typesError,
  } = useComictypes();
  const { values, setFieldValue } = useFormikContext<MangaFormData>();

  const statusPlaceholder = statusesLoading ? 'جار التحميل...' : 'اختر الحالة';
  const typePlaceholder = typesLoading ? 'جار التحميل...' : 'بدون نوع';

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="name"
          label="الاسم"
          type="text"
          placeholder="اسم المانجا"
          maxLength={250}
          autoFocus
        />
        <InputField
          id="slug"
          label="المعرّف في الرابط (slug)"
          type="text"
          placeholder="one-piece"
          dir="ltr"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Selector
          title="الحالة"
          selectedValue={values.statusId}
          setSelectedValue={(value) => setFieldValue('statusId', value)}
          options={[
            { value: '', label: statusPlaceholder },
            ...statuses.map(({ id, label }) => ({ value: String(id), label })),
          ]}
          placeholder={statusPlaceholder}
          disabled={!canReadStatuses || statusesLoading}
          note={
            !canReadStatuses && !statusesLoading
              ? 'لا تملك صلاحية قراءة حالات المانجا.'
              : undefined
          }
          errorName="statusId"
          className=""
          labelClassName={SELECTOR_LABEL_CLASS}
        />

        <Selector
          title="النوع (اختياري)"
          selectedValue={values.typeId ?? ''}
          setSelectedValue={(value) => setFieldValue('typeId', value)}
          options={[
            { value: '', label: typePlaceholder },
            ...types.map(({ id, label }) => ({ value: String(id), label })),
          ]}
          placeholder={typePlaceholder}
          disabled={typesLoading}
          note={typesError ? 'تعذر تحميل أنواع المانجا' : undefined}
          noteTone="error"
          className=""
          labelClassName={SELECTOR_LABEL_CLASS}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="author"
          label="المؤلف (اختياري)"
          type="text"
          placeholder="اسم المؤلف"
          maxLength={250}
        />
        <InputField
          id="artist"
          label="الرسام (اختياري)"
          type="text"
          placeholder="اسم الرسام"
          maxLength={250}
        />
        <InputField
          id="otherNames"
          label="أسماء أخرى (اختياري)"
          type="text"
          placeholder="أسماء بديلة"
          maxLength={250}
        />
        <InputField
          id="releaseDate"
          label="سنة الإصدار (اختياري)"
          type="text"
          inputMode="numeric"
          placeholder="2024"
          maxLength={20}
        />
      </div>

      <TextArea
        id="summary"
        label="الملخص (اختياري)"
        placeholder="نبذة عن القصة"
        rows={4}
        maxLength={5000}
      />
    </div>
  );
};

export default InfoTab;
