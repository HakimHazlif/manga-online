'use client';

import { CancelButton } from '@/components/ui/buttons/CancelButton';
import SolidButton from '@/components/ui/buttons/SolidButton';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import InputField from '@/components/ui/inputs/InputField';
import Spinner from '@/components/ui/loading/Spinner';
import { Form, Formik } from 'formik';
import { useId } from 'react';
import { useComictypeMutations } from '../hooks/useComictypeMutations';
import { ComictypeFormData, comictypeSchema } from '../schema/comictype.schema';
import { Comictype } from '../types/comictype';
import FormActions from '@/components/ui/buttons/FormActions';

type ComictypeFormDialogProps = {
  /** Omitted when creating a type. */
  comictype?: Comictype;
  onClose: () => void;
};

const ComictypeFormDialog = ({
  comictype,
  onClose,
}: ComictypeFormDialogProps) => {
  const titleId = useId();
  const { create, update } = useComictypeMutations();
  const isSaving = create.isPending || update.isPending;

  const handleSubmit = (values: ComictypeFormData) => {
    const body = { label: values.label.trim() };

    if (!comictype) {
      create.mutate(body, { onSuccess: onClose });
      return;
    }

    if (body.label === comictype.label) {
      onClose();
      return;
    }

    update.mutate({ id: comictype.id, body }, { onSuccess: onClose });
  };

  return (
    <Backdrop onClose={onClose}>
      <Popup width="w-full max-w-md" padding="p-4 sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
          }}
        >
          <h2 id={titleId} className="mb-4 text-xl font-bold">
            {comictype ? 'تعديل النوع' : 'إضافة نوع جديد'}
          </h2>

          <Formik
            initialValues={{ label: comictype?.label ?? '' }}
            validationSchema={comictypeSchema}
            onSubmit={handleSubmit}
          >
            <Form className="flex flex-col gap-4 text-sm" noValidate>
              <InputField
                id="label"
                label="اسم النوع"
                type="text"
                placeholder="مانهوا"
                maxLength={250}
                autoFocus
              />

              <FormActions
                submitLabel={comictype ? 'حفظ التعديلات' : 'إضافة'}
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

export default ComictypeFormDialog;
