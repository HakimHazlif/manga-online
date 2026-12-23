import { renderInFormik } from '@/__test__/utils/renderInFormik';
import { useComictypes } from '@/features/comictype/hooks/useComictypes';
import { useMangaStatuses } from '@/features/dashboard/hooks/useMangaStatuses';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InfoTab from './InfoTab';

jest.mock('../../../dashboard/hooks/useMangaStatuses');
jest.mock('../../../comictype/hooks/useComictypes');

const statuses = useMangaStatuses as jest.Mock;
const types = useComictypes as jest.Mock;

const STATUSES = [
  { id: 's1', label: 'مستمر' },
  { id: 's2', label: 'مكتمل' },
];
const TYPES = [
  { id: 't1', label: 'مانجا' },
  { id: 't2', label: 'مانهوا' },
];

const loaded = () => {
  statuses.mockReturnValue({
    data: STATUSES,
    isLoading: false,
    isAllowed: true,
  });
  types.mockReturnValue({ data: TYPES, isLoading: false, isError: false });
};

const open = (label: string) =>
  userEvent.click(screen.getByRole('combobox', { name: label }));

const optionLabels = () =>
  screen.getAllByRole('option').map((option) => option.textContent);

const choose = async (label: string, option: string) => {
  await open(label);
  await userEvent.click(screen.getByRole('option', { name: option }));
};

describe('InfoTab', () => {
  beforeEach(loaded);

  it('has a field for each piece of information a manga carries', () => {
    renderInFormik(<InfoTab />);

    [
      'الاسم',
      'المعرّف في الرابط (slug)',
      'الحالة',
      'النوع (اختياري)',
      'المؤلف (اختياري)',
      'الرسام (اختياري)',
      'أسماء أخرى (اختياري)',
      'سنة الإصدار (اختياري)',
      'الملخص (اختياري)',
    ].forEach((label) =>
      expect(screen.getByLabelText(label)).toBeInTheDocument(),
    );
  });

  it('shows the values of the manga being edited', () => {
    renderInFormik(<InfoTab />, {
      name: 'One Piece',
      slug: 'one-piece',
      statusId: 's2',
      typeId: 't2',
      author: 'Oda',
    });

    expect(screen.getByLabelText('الاسم')).toHaveValue('One Piece');
    expect(screen.getByLabelText('المعرّف في الرابط (slug)')).toHaveValue(
      'one-piece',
    );
    expect(screen.getByLabelText('الحالة')).toHaveTextContent('مكتمل');
    expect(screen.getByLabelText('النوع (اختياري)')).toHaveTextContent(
      'مانهوا',
    );
    expect(screen.getByLabelText('المؤلف (اختياري)')).toHaveValue('Oda');
  });

  it('writes typed text into the form', async () => {
    const { values } = renderInFormik(<InfoTab />);

    await userEvent.type(screen.getByLabelText('الاسم'), 'Naruto');

    expect(values().name).toBe('Naruto');
  });

  describe('status', () => {
    it('offers the existing statuses', async () => {
      renderInFormik(<InfoTab />);

      await open('الحالة');

      expect(optionLabels()).toEqual(['اختر الحالة', 'مستمر', 'مكتمل']);
    });

    it('is disabled, with an explanation, when the user may not read the statuses', () => {
      statuses.mockReturnValue({
        data: [],
        isLoading: false,
        isAllowed: false,
      });
      renderInFormik(<InfoTab />);

      expect(screen.getByLabelText('الحالة')).toBeDisabled();
      expect(
        screen.getByText('لا تملك صلاحية قراءة حالات المانجا.'),
      ).toBeInTheDocument();
    });

    it('is disabled while loading, without the "no permission" message', () => {
      statuses.mockReturnValue({ data: [], isLoading: true, isAllowed: false });
      renderInFormik(<InfoTab />);

      expect(screen.getByLabelText('الحالة')).toBeDisabled();
      expect(screen.getByText('جار التحميل...')).toBeInTheDocument();
      expect(
        screen.queryByText('لا تملك صلاحية قراءة حالات المانجا.'),
      ).not.toBeInTheDocument();
    });

    it('stores the chosen status', async () => {
      const { values } = renderInFormik(<InfoTab />);

      await choose('الحالة', 'مستمر');

      expect(values().statusId).toBe('s1');
    });

    it('can be chosen with the keyboard, and Escape only closes the list', async () => {
      const { values } = renderInFormik(<InfoTab />);
      const status = screen.getByRole('combobox', { name: 'الحالة' });

      act(() => status.focus());
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      expect(values().statusId).toBe('s1');

      await userEvent.keyboard('{Enter}{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(values().statusId).toBe('s1');
    });
  });

  describe('type', () => {
    it('only offers existing types, plus "no type"', async () => {
      renderInFormik(<InfoTab />);

      await open('النوع (اختياري)');

      expect(optionLabels()).toEqual(['بدون نوع', 'مانجا', 'مانهوا']);
    });

    it('stores the chosen type, and an empty value for "no type"', async () => {
      const { values } = renderInFormik(<InfoTab />, { typeId: 't1' });

      await choose('النوع (اختياري)', 'بدون نوع');

      expect(values().typeId).toBe('');
    });

    it('is disabled while the types load', () => {
      types.mockReturnValue({
        data: undefined,
        isLoading: true,
        isError: false,
      });
      renderInFormik(<InfoTab />);

      expect(screen.getByLabelText('النوع (اختياري)')).toBeDisabled();
    });

    it('says so when the types cannot be loaded', () => {
      types.mockReturnValue({
        data: undefined,
        isLoading: false,
        isError: true,
      });
      renderInFormik(<InfoTab />);

      expect(screen.getByText('تعذر تحميل أنواع المانجا')).toBeInTheDocument();
    });
  });
});
