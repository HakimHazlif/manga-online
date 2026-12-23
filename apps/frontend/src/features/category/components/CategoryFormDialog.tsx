'use client';

import SolidButton from '@/components/ui/buttons/SolidButton';
import { CancelButton } from '@/components/ui/buttons/CancelButton';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import InputField from '@/components/ui/inputs/InputField';
import Spinner from '@/components/ui/loading/Spinner';
import { CATEGORY_NAME_LENGTH } from '@/features/manga/schema/manga.schema';
import { Form, Formik } from 'formik';
import { useId } from 'react';
import { UpdateCategoryBody, Category } from '@manga-online/contracts';
import { useCategoryMutations } from '../hooks/useCategoryMutations';
import { CategoryFormData, categorySchema } from '../schema/category.schema';
import FormActions from '@/components/ui/buttons/FormActions';

type CategoryFormDialogProps = {
  /** Omitted when a new category is created. */
  category?: Category<Date>;
  onClose: () => void;
};

const CategoryFormDialog = ({ category, onClose }: CategoryFormDialogProps) => {
  const titleId = useId();
  const { create, update } = useCategoryMutations();
  const isSaving = create.isPending || update.isPending;

  const initialValues: CategoryFormData = {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
  };

  const handleSubmit = (values: CategoryFormData) => {
    const name = values.name.trim();
    const slug = values.slug.trim();

    if (!category) {
      create.mutate({ name, slug }, { onSuccess: onClose });
      return;
    }

    // Only what changed.
    const body: UpdateCategoryBody = {};
    if (name !== category.name) body.name = name;
    if (slug !== category.slug) body.slug = slug;

    if (Object.keys(body).length === 0) {
      onClose();
      return;
    }

    update.mutate({ id: category.id, body }, { onSuccess: onClose });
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
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
          }}
        >
          <h2 id={titleId} className="mb-4 text-xl font-bold">
            {category ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
          </h2>

          <Formik
            initialValues={initialValues}
            validationSchema={categorySchema}
            onSubmit={handleSubmit}
          >
            <Form className="flex flex-col gap-4 text-sm" noValidate>
              <InputField
                id="name"
                label="الاسم"
                type="text"
                placeholder="أكشن"
                maxLength={CATEGORY_NAME_LENGTH.max}
                autoFocus
              />
              <InputField
                id="slug"
                label="المعرّف في الرابط (slug)"
                type="text"
                placeholder="action"
                dir="ltr"
              />

              <FormActions
                submitLabel={category ? 'حفظ التعديلات' : 'إضافة'}
                isPending={isSaving}
                onClose={onClose}
              />
            </Form>
          </Formik>
        </div>
      </Popup>
    </Backdrop>
  );
};

export default CategoryFormDialog;
