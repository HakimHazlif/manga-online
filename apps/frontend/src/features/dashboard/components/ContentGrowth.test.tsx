import { fireEvent, render, screen, within } from '@testing-library/react';
import { monthlyGrowthFixture } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { formatFullNumber } from '@/lib/number.helpers';
import { useContentGrowth } from '../hooks/useContentGrowth';
import ContentGrowth from './ContentGrowth';

jest.mock('../hooks/useContentGrowth', () => ({
  useContentGrowth: jest.fn(),
}));

const sum = (key: 'manga' | 'chapters' | 'users') =>
  monthlyGrowthFixture.reduce((total, entry) => total + entry[key], 0);

describe('ContentGrowth', () => {
  test('renders nothing without the read_dashboard_growth permission', () => {
    mockQueryHook(useContentGrowth, {
      isAllowed: false,
      data: monthlyGrowthFixture,
    });

    const { container } = render(<ContentGrowth />);

    expect(container).toBeEmptyDOMElement();
  });

  test('shows a loading status while the growth loads', () => {
    mockQueryHook(useContentGrowth, { isAllowed: true, isLoading: true });

    render(<ContentGrowth />);

    expect(
      screen.getByRole('heading', { name: 'النمو الشهري' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
  });

  test('shows a retryable error when the growth fails to load', () => {
    const { refetch } = mockQueryHook(useContentGrowth, {
      isAllowed: true,
      isError: true,
    });

    render(<ContentGrowth />);

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message when there is no growth data', () => {
    mockQueryHook(useContentGrowth, { isAllowed: true, data: [] });

    render(<ContentGrowth />);

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
  });

  describe('with growth data', () => {
    beforeEach(() => {
      mockQueryHook(useContentGrowth, {
        isAllowed: true,
        data: monthlyGrowthFixture,
      });
    });

    test('draws one chart per series with the period total', () => {
      render(<ContentGrowth />);

      const charts = screen.getAllByRole('figure');
      expect(charts).toHaveLength(3);

      [
        ['مانجا جديدة', sum('manga')],
        ['فصول جديدة', sum('chapters')],
        ['مستخدمون جدد', sum('users')],
      ].forEach(([title, total], index) => {
        expect(charts[index]).toHaveTextContent(String(title));
        expect(charts[index]).toHaveTextContent(
          `+${formatFullNumber(Number(total))}`,
        );
        expect(within(charts[index]).getAllByRole('button')).toHaveLength(
          monthlyGrowthFixture.length,
        );
      });
    });

    test('plots each month in order on every chart', () => {
      render(<ContentGrowth />);

      const chaptersChart = screen.getAllByRole('figure')[1];
      expect(
        within(chaptersChart)
          .getAllByRole('button')
          .map((bar) => bar.getAttribute('aria-label')),
      ).toEqual(
        monthlyGrowthFixture.map(
          ({ month, chapters }) => `${month}: ${formatFullNumber(chapters)}`,
        ),
      );
    });

    test('offers the same data as an accessible table', () => {
      render(<ContentGrowth />);

      const table = screen.getByRole('table', { hidden: true });
      const headers = within(table)
        .getAllByRole('columnheader', { hidden: true })
        .map((header) => header.textContent);
      expect(headers).toEqual([
        'الشهر',
        'مانجا جديدة',
        'فصول جديدة',
        'مستخدمون جدد',
      ]);

      const rows = within(table).getAllByRole('row', { hidden: true }).slice(1);
      expect(rows).toHaveLength(monthlyGrowthFixture.length);
      rows.forEach((row, index) => {
        const { month, manga, chapters, users } = monthlyGrowthFixture[index];
        expect(
          within(row)
            .getAllByRole('cell', { hidden: true })
            .map((cell) => cell.textContent),
        ).toEqual([manga, chapters, users].map(formatFullNumber));
        expect(
          within(row).getByRole('rowheader', { hidden: true }),
        ).toHaveTextContent(month);
      });
    });
  });
});
