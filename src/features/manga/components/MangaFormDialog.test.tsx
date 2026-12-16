import { makeCategory, makeManga } from '@/__test__/utils/dashboardManga';
import { useCategories } from '@/features/category/hooks/useCategories';
import { CategoryApiService } from '@/features/category/services/category.api.service';
import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import { useAllowedPermission } from '@/features/dashboard/hooks/useAllowedPermission';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { useMangaMutations } from '../hooks/useMangaMutations';
import MangaFormDialog from './MangaFormDialog';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));
jest.mock('../hooks/useMangaMutations');
jest.mock('../../category/hooks/useCategories');
jest.mock('../../category/services/category.api.service');
jest.mock('../../comictype/hooks/useComictypes');
jest.mock('../../dashboard/hooks/useAllowedPermission');
jest.mock('../../dashboard/hooks/useMangaStatuses');

const mutations = useMangaMutations as jest.Mock;
const categoriesHook = useCategories as jest.Mock;
const typesHook = useComictypes as jest.Mock;
const statusesHook = useMangaStatuses as jest.Mock;
const allowed = useAllowedPermission as jest.Mock;
const createCategory = CategoryApiService.create as jest.Mock;

const createMutate = jest.fn();
const updateMutate = jest.fn();

const CATEGORIES = [
  makeCategory('c1', 'أكشن', 'action'),
  makeCategory('c2', 'دراما', 'drama'),
];

const setup = ({
  manga,
  grants = [],
  creating = false,
  updating = false,
}: {
  manga?: ReturnType<typeof makeManga>;
  grants?: string[];
  creating?: boolean;
  updating?: boolean;
} = {}) => {
  const onClose = jest.fn();

  mutations.mockReturnValue({
    create: { mutate: createMutate, isPending: creating },
    update: { mutate: updateMutate, isPending: updating },
  });
  allowed.mockImplementation((name: string) => ({
    isAllowed: grants.includes(name),
    isLoading: false,
  }));
  categoriesHook.mockReturnValue({
    data: CATEGORIES,
    isLoading: false,
    isError: false,
  });
  typesHook.mockReturnValue({
    data: [
      { id: 't1', label: 'مانجا' },
      { id: 't2', label: 'مانهوا' },
    ],
    isLoading: false,
    isError: false,
  });
  statusesHook.mockReturnValue({
    data: [
      { id: 's1', label: 'مستمر' },
      { id: 's2', label: 'مكتمل' },
    ],
    isLoading: false,
    isAllowed: true,
  });

  render(<MangaFormDialog manga={manga} onClose={onClose} />);
  return { onClose, user: userEvent.setup() };
};

const storedManga = () =>
  makeManga({
    id: 'm1',
    name: 'One Piece',
    slug: 'one-piece',
    statusId: 's1',
    typeId: 't1',
    author: 'Oda',
    artist: null,
    otherNames: null,
    releaseDate: '1997',
    summary: 'A pirate adventure with a long summary',
    caution: 0,
    hot: 0,
    cover: 1,
    categories: [CATEGORIES[0]],
  });

const tab = (name: string) =>
  screen.getByRole('tab', { name: new RegExp(name) });
// The category form has an "إضافة" button too: pick the one that submits.
const submit = (label = 'إضافة') =>
  screen
    .getAllByRole('button', { name: label })
    .find((button) => button.getAttribute('type') === 'submit')!;

/** A tab panel by the name of its tab (hidden panels included). */
const panel = (name: string) =>
  screen.getByRole('tabpanel', { name: new RegExp(name), hidden: true });

/** Fills the two required text fields and the status of the Info tab. */
const fillRequired = async (user: ReturnType<typeof userEvent.setup>) => {
  const info = within(panel('المعلومات'));
  await user.type(info.getByLabelText('الاسم'), 'Naruto');
  await user.type(info.getByLabelText('المعرّف في الرابط (slug)'), 'naruto');
  await user.click(info.getByLabelText('الحالة'));
  await user.click(info.getByRole('option', { name: 'مستمر' }));
};

/** The only payload a mutation was started with. */
const sent = (mutate: jest.Mock) => {
  expect(mutate).toHaveBeenCalledTimes(1);
  return mutate.mock.calls[0][0];
};

/** A promise a test settles by hand, to observe the "while" state. */
const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('MangaFormDialog', () => {
  beforeAll(() => {
    URL.createObjectURL = jest.fn(() => 'blob:cover');
    URL.revokeObjectURL = jest.fn();
  });
  beforeEach(() => jest.clearAllMocks());

  describe('layout', () => {
    it('is a modal dialog titled for adding a manga', () => {
      setup();

      const dialog = screen.getByRole('dialog', { name: 'إضافة مانجا جديدة' });
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(submit('إضافة')).toBeInTheDocument();
    });

    it('is titled for editing, with its own submit label, when given a manga', () => {
      setup({ manga: storedManga() });

      expect(
        screen.getByRole('dialog', { name: 'تعديل المانجا' }),
      ).toBeInTheDocument();
      expect(submit('حفظ التعديلات')).toBeInTheDocument();
    });

    it.each([[undefined], [storedManga()]])(
      'has the same four tabs to create and to edit',
      (manga) => {
        setup({ manga });

        expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual([
          'المعلومات',
          'التصنيفات',
          'الغلاف',
          'الإعدادات',
        ]);
      },
    );

    it('opens on the Info tab and shows one panel at a time', () => {
      setup();

      expect(tab('المعلومات')).toHaveAttribute('aria-selected', 'true');
      const panels = screen.getAllByRole('tabpanel', { hidden: true });
      expect(panels.filter((panel) => !panel.hidden)).toHaveLength(1);
      expect(screen.getByLabelText('الاسم')).toBeVisible();
    });

    it('moves between tabs without losing what was typed', async () => {
      const { user } = setup();
      await user.type(screen.getByLabelText('الاسم'), 'Naruto');

      await user.click(tab('الإعدادات'));
      expect(screen.getByLabelText('محتوى يتطلب تنبيها')).toBeVisible();
      await user.click(tab('المعلومات'));

      expect(screen.getByLabelText('الاسم')).toHaveValue('Naruto');
    });

    it('shows the values of the manga being edited', async () => {
      const { user } = setup({ manga: storedManga() });

      expect(screen.getByLabelText('الاسم')).toHaveValue('One Piece');
      expect(screen.getByLabelText('الحالة')).toHaveTextContent('مستمر');
      expect(screen.getByLabelText('النوع (اختياري)')).toHaveTextContent(
        'مانجا',
      );
      await user.click(tab('التصنيفات'));
      expect(screen.getByRole('button', { name: 'أكشن' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(screen.getByRole('button', { name: 'دراما' })).toHaveAttribute(
        'aria-pressed',
        'false',
      );
    });

    it('shows the stored cover of the manga being edited', async () => {
      const { user } = setup({ manga: storedManga() });

      await user.click(tab('الغلاف'));

      expect(
        screen.getByRole('img', { name: 'معاينة الغلاف' }),
      ).toHaveAttribute(
        'src',
        expect.stringContaining('/img/manga/one-piece/cover.webp'),
      );
    });

    it('shows no cover for a manga that has none', async () => {
      const { user } = setup({ manga: { ...storedManga(), cover: null } });

      await user.click(tab('الغلاف'));

      expect(
        screen.queryByRole('img', { name: 'معاينة الغلاف' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('closing', () => {
    it('closes with the cancel button', async () => {
      const { user, onClose } = setup();

      await user.click(screen.getByRole('button', { name: 'إلغاء' }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('closes with Escape', async () => {
      const { user, onClose } = setup();

      await user.keyboard('{Escape}');

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('closes when the dark background is clicked, but not the dialog itself', async () => {
      const { user, onClose } = setup();

      await user.click(screen.getByRole('dialog'));
      expect(onClose).not.toHaveBeenCalled();

      await user.click(screen.getByRole('dialog').closest('.fixed')!);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not send anything when closed', async () => {
      const { user } = setup();
      await fillRequired(user);

      await user.click(screen.getByRole('button', { name: 'إلغاء' }));

      expect(createMutate).not.toHaveBeenCalled();
      expect(updateMutate).not.toHaveBeenCalled();
    });
  });

  describe('permissions', () => {
    it('hides the hot checkbox from a user without manage_hot_manga', async () => {
      const { user } = setup({ grants: [] });

      await user.click(tab('الإعدادات'));

      expect(screen.queryByLabelText(/مانجا رائجة/)).not.toBeInTheDocument();
    });

    it('shows the hot checkbox with manage_hot_manga', async () => {
      const { user } = setup({ grants: ['manage_hot_manga'] });

      await user.click(tab('الإعدادات'));

      expect(screen.getByLabelText(/مانجا رائجة/)).toBeInTheDocument();
    });

    it('hides the new-category form from a user without add_category', async () => {
      const { user } = setup({ grants: [] });

      await user.click(tab('التصنيفات'));

      expect(screen.queryByText('تصنيف جديد')).not.toBeInTheDocument();
    });

    it('shows the new-category form with add_category', async () => {
      const { user } = setup({ grants: ['add_category'] });

      await user.click(tab('التصنيفات'));

      expect(screen.getByText('تصنيف جديد')).toBeInTheDocument();
    });

    it('asks for exactly the two permissions that unlock extra controls', () => {
      setup();

      expect(allowed).toHaveBeenCalledWith('add_category');
      expect(allowed).toHaveBeenCalledWith('manage_hot_manga');
    });

    it('never sends hot for a user without manage_hot_manga, even for a hot manga', async () => {
      const { user } = setup({
        manga: { ...storedManga(), hot: 1 },
        grants: [],
      });
      await user.type(screen.getByLabelText('الاسم'), '!');

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).not.toHaveProperty('hot');
    });
  });

  describe('validation', () => {
    it('refuses an empty form, shows the errors and sends nothing', async () => {
      const { user } = setup();

      await user.click(submit());

      expect(await screen.findByText('اسم المانجا مطلوب')).toBeInTheDocument();
      expect(screen.getByText('المعرّف (slug) مطلوب')).toBeInTheDocument();
      expect(screen.getByText('اختر حالة المانجا')).toBeInTheDocument();
      expect(createMutate).not.toHaveBeenCalled();
    });

    it('flags the tab that holds the errors', async () => {
      const { user } = setup();

      await user.click(submit());

      expect(
        await screen.findByRole('tab', { name: /المعلومات.*يحتوي على أخطاء/ }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('tab', { name: 'الإعدادات' }),
      ).toBeInTheDocument();
    });

    it('goes back to the tab with the error when the form is refused', async () => {
      const { user } = setup();
      await user.click(tab('الإعدادات'));

      await user.click(submit());

      await waitFor(() =>
        expect(tab('المعلومات')).toHaveAttribute('aria-selected', 'true'),
      );
      expect(screen.getByLabelText('الاسم')).toBeVisible();
    });

    it('refuses an invalid slug', async () => {
      const { user } = setup();
      await fillRequired(user);
      await user.clear(screen.getByLabelText('المعرّف في الرابط (slug)'));
      await user.type(
        screen.getByLabelText('المعرّف في الرابط (slug)'),
        'Not Valid',
      );

      await user.click(submit());

      expect(
        await screen.findByText(/أحرفا إنجليزية صغيرة/),
      ).toBeInTheDocument();
      expect(createMutate).not.toHaveBeenCalled();
    });
  });

  describe('creating a manga', () => {
    it('sends only the required fields when nothing else is filled', async () => {
      const { user } = setup();
      await fillRequired(user);

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(sent(createMutate)).toEqual({
        name: 'Naruto',
        slug: 'naruto',
        statusId: 's1',
        caution: false,
      });
    });

    it('sends the optional fields, the type and the categories that were set', async () => {
      const { user } = setup();
      await fillRequired(user);
      await user.type(
        screen.getByLabelText('المؤلف (اختياري)'),
        '  Kishimoto ',
      );
      await user.type(screen.getByLabelText('سنة الإصدار (اختياري)'), '1999');
      await user.click(screen.getByLabelText('النوع (اختياري)'));
      await user.click(screen.getByRole('option', { name: 'مانهوا' }));
      await user.click(tab('التصنيفات'));
      await user.click(screen.getByRole('button', { name: 'دراما' }));
      await user.click(tab('الإعدادات'));
      await user.click(screen.getByLabelText('محتوى يتطلب تنبيها'));

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(sent(createMutate)).toEqual({
        name: 'Naruto',
        slug: 'naruto',
        statusId: 's1',
        author: 'Kishimoto',
        releaseDate: '1999',
        typeId: 't2',
        categoryIds: ['c2'],
        caution: true,
      });
    });

    it('sends hot only when the user may set it and did', async () => {
      const { user } = setup({ grants: ['manage_hot_manga'] });
      await fillRequired(user);
      await user.click(tab('الإعدادات'));
      await user.click(screen.getByLabelText(/مانجا رائجة/));

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(sent(createMutate).hot).toBe(true);
    });

    it('sends the chosen cover image', async () => {
      const { user } = setup();
      await fillRequired(user);
      await user.click(tab('الغلاف'));
      const cover = new File(['x'], 'cover.png', { type: 'image/png' });
      await user.upload(screen.getByLabelText(/اختر صورة الغلاف/), cover);

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(sent(createMutate).cover).toBe(cover);
    });

    it('closes the dialog when the manga is created', async () => {
      const { user, onClose } = setup();
      await fillRequired(user);

      await user.click(submit());
      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(onClose).not.toHaveBeenCalled();
      act(() => createMutate.mock.calls[0][1].onSuccess());

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('stays open, with the values kept, when creating fails', async () => {
      const { user, onClose } = setup();
      await fillRequired(user);

      await user.click(submit());
      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      // The mutation reports the error itself and never calls onSuccess.

      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByLabelText('الاسم')).toHaveValue('Naruto');
      expect(submit()).toBeEnabled();
    });

    it('does not use the update mutation', async () => {
      const { user } = setup();
      await fillRequired(user);

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(updateMutate).not.toHaveBeenCalled();
    });
  });

  describe('editing a manga', () => {
    it('closes without a request when nothing changed', async () => {
      const { user, onClose } = setup({ manga: storedManga() });

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(updateMutate).not.toHaveBeenCalled();
    });

    it('sends only the fields that changed, with the id', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.clear(screen.getByLabelText('الاسم'));
      await user.type(screen.getByLabelText('الاسم'), 'One Piece 2');

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate)).toEqual({
        id: 'm1',
        payload: { name: 'One Piece 2' },
      });
      expect(createMutate).not.toHaveBeenCalled();
    });

    it('sends the new slug, which also moves the cover on the server', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.clear(screen.getByLabelText('المعرّف في الرابط (slug)'));
      await user.type(
        screen.getByLabelText('المعرّف في الرابط (slug)'),
        'one-piece-new',
      );

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ slug: 'one-piece-new' });
    });

    it('sends an empty text to clear an optional field', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.clear(screen.getByLabelText('المؤلف (اختياري)'));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ author: '' });
    });

    it('sends an empty type to clear the type', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.click(screen.getByLabelText('النوع (اختياري)'));
      await user.click(screen.getByRole('option', { name: 'بدون نوع' }));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ typeId: '' });
    });

    it('sends the new category set when it changes, and an empty one when all are removed', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.click(tab('التصنيفات'));
      await user.click(screen.getByRole('button', { name: 'أكشن' }));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ categoryIds: [] });
    });

    it('does not resend categories that were selected again in a different order', async () => {
      const manga = {
        ...storedManga(),
        categories: [CATEGORIES[0], CATEGORIES[1]],
      };
      const { user, onClose } = setup({ manga });
      await user.click(tab('التصنيفات'));
      await user.click(screen.getByRole('button', { name: 'أكشن' }));
      await user.click(screen.getByRole('button', { name: 'أكشن' }));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(updateMutate).not.toHaveBeenCalled();
    });

    it('sends hot when a user with manage_hot_manga changes it', async () => {
      const { user } = setup({
        manga: storedManga(),
        grants: ['manage_hot_manga'],
      });
      await user.click(tab('الإعدادات'));
      await user.click(screen.getByLabelText(/مانجا رائجة/));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ hot: true });
    });

    it('asks to remove the cover when it is deleted', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.click(tab('الغلاف'));
      await user.click(screen.getByRole('button', { name: /حذف الغلاف/ }));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ removeCover: true });
    });

    it('sends nothing for the cover once the deletion is undone', async () => {
      const { user, onClose } = setup({ manga: storedManga() });
      await user.click(tab('الغلاف'));
      await user.click(screen.getByRole('button', { name: /حذف الغلاف/ }));
      await user.click(screen.getByRole('button', { name: /تراجع عن الحذف/ }));

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(onClose).toHaveBeenCalled());
      expect(updateMutate).not.toHaveBeenCalled();
    });

    it('sends the new cover and not a removal when the cover is replaced', async () => {
      const { user } = setup({ manga: storedManga() });
      await user.click(tab('الغلاف'));
      const cover = new File(['x'], 'new.png', { type: 'image/png' });
      await user.upload(screen.getByLabelText(/استبدال الغلاف/), cover);

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload).toEqual({ cover });
    });

    it('closes when the update succeeds', async () => {
      const { user, onClose } = setup({ manga: storedManga() });
      await user.type(screen.getByLabelText('الاسم'), '!');

      await user.click(submit('حفظ التعديلات'));
      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(onClose).not.toHaveBeenCalled();
      act(() => updateMutate.mock.calls[0][1].onSuccess());

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('while a mutation runs', () => {
    it.each([
      ['creating', { creating: true }, undefined],
      ['updating', { updating: true }, storedManga()],
    ])(
      'disables the submit button and shows a spinner while %s',
      (_, state, manga) => {
        setup({ ...state, manga });

        expect(
          screen.getByRole('status', { name: 'loading' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /loading/ })).toBeDisabled();
      },
    );

    it('does not show a spinner when idle', () => {
      setup();

      expect(
        screen.queryByRole('status', { name: 'loading' }),
      ).not.toBeInTheDocument();
      expect(submit()).toBeEnabled();
    });

    it('locks the cover picker while saving', async () => {
      const { user } = setup({ creating: true });

      await user.click(tab('الغلاف'));

      expect(screen.getByLabelText(/اختر صورة الغلاف/)).toBeDisabled();
    });
  });

  describe('new categories', () => {
    const addPending = async (
      user: ReturnType<typeof userEvent.setup>,
      name: string,
      slug: string,
    ) => {
      await user.click(tab('التصنيفات'));
      const form = within(panel('التصنيفات'));
      await user.type(form.getByLabelText('الاسم'), name);
      await user.type(form.getByLabelText('المعرّف (slug)'), slug);
      await user.click(form.getByRole('button', { name: 'إضافة' }));
    };

    it('creates them before the manga and links them by id', async () => {
      createCategory.mockResolvedValue(makeCategory('new-1', 'رعب', 'horror'));
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);
      await addPending(user, 'رعب', 'horror');
      await user.click(screen.getByRole('button', { name: 'دراما' }));

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(createCategory).toHaveBeenCalledWith({
        name: 'رعب',
        slug: 'horror',
      });
      expect(sent(createMutate).categoryIds).toEqual(['c2', 'new-1']);
      expect(createCategory.mock.invocationCallOrder[0]).toBeLessThan(
        createMutate.mock.invocationCallOrder[0],
      );
    });

    it('creates several in the order they were added', async () => {
      createCategory
        .mockResolvedValueOnce(makeCategory('n1', 'رعب', 'horror'))
        .mockResolvedValueOnce(makeCategory('n2', 'خيال', 'fantasy'));
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);
      await addPending(user, 'رعب', 'horror');
      await addPending(user, 'خيال', 'fantasy');

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(createCategory.mock.calls.map(([body]) => body.slug)).toEqual([
        'horror',
        'fantasy',
      ]);
      expect(sent(createMutate).categoryIds).toEqual(['n1', 'n2']);
    });

    it('does not create the manga, and says why, when a category cannot be created', async () => {
      createCategory.mockRejectedValue(new Error('التصنيف موجود'));
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);
      await addPending(user, 'رعب', 'horror');

      await user.click(submit());

      await waitFor(() => expect(toast.error).toHaveBeenCalled());
      expect(toast.error).toHaveBeenCalledWith('تصنيف «رعب»: التصنيف موجود');
      expect(createMutate).not.toHaveBeenCalled();
    });

    it('shows a general message when the failure has no text', async () => {
      createCategory.mockRejectedValue('boom');
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);
      await addPending(user, 'رعب', 'horror');

      await user.click(submit());

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('فشل إضافة التصنيف «رعب»'),
      );
    });

    it('does not create a category twice when the user retries after a failure', async () => {
      createCategory
        .mockResolvedValueOnce(makeCategory('n1', 'رعب', 'horror'))
        .mockRejectedValueOnce(new Error('فشل'))
        .mockResolvedValueOnce(makeCategory('n2', 'خيال', 'fantasy'));
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);
      await addPending(user, 'رعب', 'horror');
      await addPending(user, 'خيال', 'fantasy');

      await user.click(submit());
      await waitFor(() => expect(toast.error).toHaveBeenCalled());
      expect(createMutate).not.toHaveBeenCalled();

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(createCategory.mock.calls.map(([body]) => body.slug)).toEqual([
        'horror',
        'fantasy',
        'fantasy',
      ]);
      expect(sent(createMutate).categoryIds).toEqual(['n1', 'n2']);
    });

    it('disables the submit button while the categories are being created', async () => {
      const pending = deferred<ReturnType<typeof makeCategory>>();
      createCategory.mockReturnValue(pending.promise);
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);
      await addPending(user, 'رعب', 'horror');

      await user.click(submit());

      await waitFor(() =>
        expect(screen.getByRole('button', { name: /loading/ })).toBeDisabled(),
      );
      expect(createMutate).not.toHaveBeenCalled();

      await act(async () =>
        pending.resolve(makeCategory('n1', 'رعب', 'horror')),
      );
      await waitFor(() => expect(createMutate).toHaveBeenCalled());
    });

    it('creates the categories and updates the manga when editing', async () => {
      createCategory.mockResolvedValue(makeCategory('n1', 'رعب', 'horror'));
      const { user } = setup({
        manga: storedManga(),
        grants: ['add_category'],
      });
      await addPending(user, 'رعب', 'horror');

      await user.click(submit('حفظ التعديلات'));

      await waitFor(() => expect(updateMutate).toHaveBeenCalled());
      expect(sent(updateMutate).payload.categoryIds).toEqual(['c1', 'n1']);
    });

    it('does not call the category service at all when there are none to create', async () => {
      const { user } = setup({ grants: ['add_category'] });
      await fillRequired(user);

      await user.click(submit());

      await waitFor(() => expect(createMutate).toHaveBeenCalled());
      expect(createCategory).not.toHaveBeenCalled();
    });
  });

  it('can be submitted by the form submit event (Enter in a field)', async () => {
    const { user } = setup();
    await fillRequired(user);

    fireEvent.submit(screen.getByRole('dialog').querySelector('form')!);

    await waitFor(() => expect(createMutate).toHaveBeenCalled());
  });
});
