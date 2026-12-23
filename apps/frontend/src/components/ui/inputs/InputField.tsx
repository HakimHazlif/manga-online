'use client';

import { InputHTMLAttributes, useState } from 'react';

import { FiEye, FiEyeOff } from 'react-icons/fi';
import { IconType } from 'react-icons';
import { ErrorMessage, Field, useFormikContext } from 'formik';
import { LoginFormData } from '@/features/auth/schemas/login.schema';
import { SignupFormData } from '@/app/signup/_schema/signup.schema';
import { UpdateUsernameFormData } from '@/features/auth/schemas/updateUsername.schema';
import { PasswordFormData } from '@/features/auth/schemas/passwordsSchema';
import { MangaFormData } from '@/features/manga/schema/manga.schema';
import { ChapterFormData } from '@/features/chapter/schema/chapter.schema';
import { ComictypeFormData } from '@/features/comictype/schema/comictype.schema';

type FormId = keyof (LoginFormData &
  SignupFormData &
  UpdateUsernameFormData &
  PasswordFormData &
  MangaFormData &
  ChapterFormData &
  ComictypeFormData);

type InputProps = {
  id: FormId;
  label: string;
  type: string;
  placeholder: string;
  Icon?: IconType | null;
  forPassword?: boolean | null;
};

const InputField = ({
  id,
  label,
  type,
  placeholder,
  Icon = null,
  forPassword = false,
  ...props
}: InputProps & InputHTMLAttributes<HTMLInputElement>) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { errors, touched } = useFormikContext<
    LoginFormData &
      SignupFormData &
      UpdateUsernameFormData &
      PasswordFormData &
      MangaFormData &
      ChapterFormData &
      ComictypeFormData
  >();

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
        {Icon && (
          <div className="flex items-center pointer-events-none text-color-3 ml-2">
            <Icon className="h-5 w-5 text-color-3" />
          </div>
        )}
        <Field
          id={id}
          name={id}
          type={showPassword ? 'text' : type}
          placeholder={placeholder}
          className="block w-full pl-3 py-2 sm:text-base outline-0"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />

        {forPassword && (
          <div className="flex items-center mr-2">
            <button
              type="button"
              onClick={() => setShowPassword((prev: boolean) => !prev)}
              className="text-gray-400 hover:text-gray-500 focus:outline-none"
            >
              {showPassword ? (
                <FiEyeOff className="h-5 w-5" />
              ) : (
                <FiEye className="h-5 w-5" />
              )}
            </button>
          </div>
        )}
      </div>
      <ErrorMessage
        name={id}
        component="p"
        className="mt-1 text-sm text-red-600"
      />
    </div>
  );
};

export default InputField;
