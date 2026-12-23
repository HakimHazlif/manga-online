import { makeCategory } from '@/__test__/utils/dashboardManga';
import { renderInFormik } from '@/__test__/utils/renderInFormik';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoriesTab from './CategoriesTab';

const CATEGORIES = [
  makeCategory('c1', 'أكشن', 'action'),
  makeCategory('c2', 'دراما', 'drama'),
  makeCategory('c3', 'Comedy', 'comedy'),
];

type Props = Partial<Parameters<typeof CategoriesTab>[0]>;

const setup = (props: Props = {}, initial = {}) =>
  renderInFormik(
    <CategoriesTab
      categories={CATEGORIES}
      isLoading={false}
      isError={false}
      canAddCategory={false}
      {...props}
    />,
    initial,
  );

const chip = (name: string) => screen.getByRole('button', { name });

describe('CategoriesTab: existing categories', () => {
  it('lists every existing category as a toggle button', () => {
    setup();

    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(3);
  });

  it('shows which categories the manga already has', () => {
    setup({}, { categoryIds: ['c2'] });

    expect(chip('دراما')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('أكشن')).toHaveAttribute('aria-pressed', 'false');
  });

  it('selects and unselects a category', async () => {
    const user = userEvent.setup();
    const { values } = setup();

    await user.click(chip('أكشن'));
    await user.click(chip('دراما'));
    expect(values().categoryIds).toEqual(['c1', 'c2']);

    await user.click(chip('أكشن'));
    expect(values().categoryIds).toEqual(['c2']);
  });

  it('counts the selected categories, new ones included', () => {
    setup(
      {},
      {
        categoryIds: ['c1'],
        newCategories: [{ name: 'جديد', slug: 'new' }],
      },
    );

    expect(screen.getByText('(2 محدد)')).toBeInTheDocument();
  });

  it('never submits the form when a chip is pressed', async () => {
    const { onSubmit } = setup();

    await userEvent.click(chip('أكشن'));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  describe('search', () => {
    it('narrows the list, ignoring case', async () => {
      setup();

      await userEvent.type(screen.getByRole('searchbox'), 'COME');

      expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(1);
      expect(chip('Comedy')).toBeInTheDocument();
    });

    it('says when nothing matches', async () => {
      setup();

      await userEvent.type(screen.getByRole('searchbox'), 'zzz');

      expect(screen.getByText('لا توجد تصنيفات مطابقة')).toBeInTheDocument();
    });

    it('keeps the selection of categories that are filtered out', async () => {
      const user = userEvent.setup();
      const { values } = setup({}, { categoryIds: ['c1'] });

      await user.type(screen.getByRole('searchbox'), 'COME');
      await user.click(chip('Comedy'));

      expect(values().categoryIds).toEqual(['c1', 'c3']);
    });
  });

  describe('loading states', () => {
    it('shows a loading message', () => {
      setup({ categories: [], isLoading: true });

      expect(screen.getByText('جار تحميل التصنيفات...')).toBeInTheDocument();
    });

    it('shows an alert when the categories cannot be loaded', () => {
      setup({ categories: [], isError: true });

      expect(screen.getByRole('alert')).toHaveTextContent(
        'تعذر تحميل التصنيفات',
      );
    });
  });
});

describe('CategoriesTab: new categories (add_category)', () => {
  it('offers no way to create a category without the permission', () => {
    setup({ canAddCategory: false });

    expect(screen.queryByText('تصنيف جديد')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'إضافة' }),
    ).not.toBeInTheDocument();
  });

  it('offers the form to a user with the permission', () => {
    setup({ canAddCategory: true });

    expect(screen.getByText('تصنيف جديد')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إضافة' })).toBeInTheDocument();
  });

  describe('adding', () => {
    const fill = async (name: string, slug: string) => {
      const user = userEvent.setup();
      const group = screen.getByRole('group', { name: 'تصنيف جديد' });
      await user.type(within(group).getByLabelText('الاسم'), name);
      await user.type(within(group).getByLabelText('المعرّف (slug)'), slug);
      return user;
    };

    it('keeps the category as pending, to be created when the manga is saved', async () => {
      const { values } = setup({ canAddCategory: true });
      const user = await fill('رعب', 'horror');

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(values().newCategories).toEqual([{ name: 'رعب', slug: 'horror' }]);
      expect(values().categoryIds).toEqual([]);
      expect(
        within(screen.getByRole('list', { name: 'تصنيفات جديدة' })).getByText(
          'رعب',
        ),
      ).toBeInTheDocument();
    });

    it('clears the inputs after adding', async () => {
      setup({ canAddCategory: true });
      const user = await fill('رعب', 'horror');

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(screen.getByLabelText('الاسم')).toHaveValue('');
      expect(screen.getByLabelText('المعرّف (slug)')).toHaveValue('');
    });

    it('adds with the Enter key, without submitting the manga form', async () => {
      const { values, onSubmit } = setup({ canAddCategory: true });
      const user = await fill('رعب', 'horror');

      await user.type(screen.getByLabelText('المعرّف (slug)'), '{Enter}');

      expect(values().newCategories).toHaveLength(1);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('trims the name and the slug', async () => {
      const { values } = setup({ canAddCategory: true });
      const user = await fill('  رعب  ', '  horror  ');

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(values().newCategories).toEqual([{ name: 'رعب', slug: 'horror' }]);
    });

    it.each([
      ['a name that is too short', 'ر', 'horror', /اسم التصنيف/],
      ['a slug with capitals', 'رعب', 'Horror', /المعرّف/],
      ['a slug with spaces', 'رعب', 'ho rror', /المعرّف/],
      ['a slug that is too short', 'رعب', 'h', /المعرّف/],
      ['an empty slug', 'رعب', '', /المعرّف/],
    ])('refuses %s', async (_, name, slug, message) => {
      const { values } = setup({ canAddCategory: true });
      const user = userEvent.setup();
      const nameInput = screen.getByLabelText('الاسم');
      // `maxLength` stops the typing, so the value is set in one go.
      await user.click(nameInput);
      await user.paste(name);
      if (slug) {
        await user.click(screen.getByLabelText('المعرّف (slug)'));
        await user.paste(slug);
      }

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(screen.getByRole('alert')).toHaveTextContent(message);
      expect(values().newCategories).toEqual([]);
    });

    it('refuses a category that already exists (same slug)', async () => {
      const { values } = setup({ canAddCategory: true });
      const user = await fill('اسم مختلف', 'action');

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(screen.getByRole('alert')).toHaveTextContent(
        'يوجد تصنيف بهذا الاسم أو المعرّف',
      );
      expect(values().newCategories).toEqual([]);
    });

    it('refuses a category that already exists (same name, any case)', async () => {
      const { values } = setup({ canAddCategory: true });
      const user = await fill('comedy', 'laugh');

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(values().newCategories).toEqual([]);
    });

    it('refuses the same new category twice', async () => {
      const { values } = setup({ canAddCategory: true });
      const user = await fill('رعب', 'horror');
      await user.click(screen.getByRole('button', { name: 'إضافة' }));
      await user.type(screen.getByLabelText('الاسم'), 'رعب');
      await user.type(screen.getByLabelText('المعرّف (slug)'), 'horror');

      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(values().newCategories).toHaveLength(1);
    });

    it('removes the error once a valid category is added', async () => {
      setup({ canAddCategory: true });
      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'إضافة' }));
      expect(screen.getByRole('alert')).toBeInTheDocument();

      await user.type(screen.getByLabelText('الاسم'), 'رعب');
      await user.type(screen.getByLabelText('المعرّف (slug)'), 'horror');
      await user.click(screen.getByRole('button', { name: 'إضافة' }));

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('removes a pending category', async () => {
    const { values } = setup(
      { canAddCategory: true },
      { newCategories: [{ name: 'رعب', slug: 'horror' }] },
    );

    await userEvent.click(screen.getByRole('button', { name: 'إزالة رعب' }));

    expect(values().newCategories).toEqual([]);
  });
});
