import { MangaFormData } from '@/features/manga/schema/manga.schema';
import { render, screen } from '@testing-library/react';
import { Form, Formik } from 'formik';
import { ReactNode } from 'react';

export const emptyFormValues: MangaFormData = {
  name: '',
  slug: '',
  statusId: '',
  typeId: '',
  author: '',
  artist: '',
  otherNames: '',
  releaseDate: '',
  summary: '',
  caution: false,
  hot: false,
  categoryIds: [],
  newCategories: [],
};

/**
 * Renders a manga form tab inside a real Formik form and exposes the values
 * Formik holds, so a test can check what the user's actions changed.
 */
export const renderInFormik = (
  ui: ReactNode,
  initialValues: Partial<MangaFormData> = {},
) => {
  const onSubmit = jest.fn();

  const view = render(
    <Formik
      initialValues={{ ...emptyFormValues, ...initialValues }}
      onSubmit={onSubmit}
    >
      {({ values }) => (
        <Form>
          {ui}
          <output data-testid="form-values">{JSON.stringify(values)}</output>
        </Form>
      )}
    </Formik>,
  );

  return {
    ...view,
    onSubmit,
    values: (): MangaFormData =>
      JSON.parse(screen.getByTestId('form-values').textContent ?? '{}'),
  };
};
