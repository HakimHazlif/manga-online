'use client';

import { InputHTMLAttributes, useState } from 'react';
import { ErrorMessage, Field, useFormikContext } from 'formik';
import { BioFormData } from '@/features/user/schemas/bioSchema';
import { MangaFormData } from '@/features/manga/schema/manga.schema';

type FormId = keyof (BioFormData & MangaFormData);

type TextAreaProps = {
  id: FormId;
  label: string;
  placeholder: string;
  rows?: number;
};

const TextArea = ({
  id,
  label,
  placeholder,
  rows = 4,
  ...props
}: TextAreaProps & InputHTMLAttributes<HTMLTextAreaElement>) => {
  const [isFocused, setIsFocused] = useState(false);

  const { errors, touched } = useFormikContext<BioFormData & MangaFormData>();

  const error = errors[id];
  const touchedField = touched[id];

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-color-2">
        {label}
      </label>
      <div
        className={`mt-1 rounded-md shadow-sm py-0.5 px-2 flex items-center border ${
          error && touchedField ? 'border-red-500' : 'border-color-5'
        } ${isFocused ? 'outline-primary-500' : 'outline-0'}`}
      >
        <Field
          as="textarea"
          id={id}
          name={id}
          placeholder={placeholder}
          className="block w-full pl-3 py-2 sm:text-base outline-0"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          rows={rows}
          {...props}
        />
      </div>
      <ErrorMessage
        name={id}
        component="p"
        className="mt-1 text-sm text-red-600"
      />
    </div>
  );
};

export default TextArea;
