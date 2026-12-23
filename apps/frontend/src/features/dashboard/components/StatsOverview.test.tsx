import { fireEvent, render, screen, within } from '@testing-library/react';
import { dashboardStatsFixture } from '@/__test__/utils/fakeDashboard';
import { mockQueryHook } from '@/__test__/utils/mockQueryHook';
import { formatFullNumber } from '@/lib/number.helpers';
import { useDashboardStats } from '../hooks/useDashboardStats';
import StatsOverview from './StatsOverview';

jest.mock('../hooks/useDashboardStats', () => ({
  useDashboardStats: jest.fn(),
}));

describe('StatsOverview', () => {
  test('renders nothing without the read_dashboard_stats permission', () => {
    mockQueryHook(useDashboardStats, {
      isAllowed: false,
      data: dashboardStatsFixture,
    });

    const { container } = render(<StatsOverview />);

    expect(container).toBeEmptyDOMElement();
  });

  test('shows a loading status while the stats load', () => {
    mockQueryHook(useDashboardStats, { isAllowed: true, isLoading: true });

    render(<StatsOverview />);

    expect(
      screen.getByRole('status', { name: 'جار تحميل الإحصائيات' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'إحصائيات الموقع' }),
    ).not.toBeInTheDocument();
  });

  test('shows a retryable error when the stats fail to load', () => {
    const { refetch } = mockQueryHook(useDashboardStats, {
      isAllowed: true,
      isError: true,
    });

    render(<StatsOverview />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'تعذر تحميل الإحصائيات',
    );
    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  test('treats a missing response as an error', () => {
    mockQueryHook(useDashboardStats, { isAllowed: true, data: undefined });

    render(<StatsOverview />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'تعذر تحميل الإحصائيات',
    );
  });

  describe('with stats', () => {
    beforeEach(() => {
      mockQueryHook(useDashboardStats, {
        isAllowed: true,
        data: dashboardStatsFixture,
      });
    });

    test('shows a card with total and growth for each content type', () => {
      render(<StatsOverview />);

      const cards = within(
        screen.getByRole('region', { name: 'إحصائيات الموقع' }),
      ).getAllByRole('listitem');

      expect(cards).toHaveLength(4);
      [
        ['المانجا', '1.2K', '+12'],
        ['الفصول', '48.3K', `+${formatFullNumber(1520)}`],
        ['الصفحات', '2.5M', `+${formatFullNumber(30500)}`],
        ['المستخدمون', '980', '+0'],
      ].forEach(([label, total, recent], index) => {
        expect(cards[index]).toHaveTextContent(label);
        expect(within(cards[index]).getByText(total)).toBeInTheDocument();
        expect(within(cards[index]).getByText(recent)).toBeInTheDocument();
      });
    });

    test('shows the engagement totals in compact form with full values on hover', () => {
      render(<StatsOverview />);

      const terms = screen.getAllByRole('term');
      const definitions = screen.getAllByRole('definition');

      [
        ['المشاهدات', '3.4M', 3400000],
        ['التعليقات', '15K', 15000],
        ['المفضلة', '820', 820],
        ['العلامات المرجعية', '1K', 1000],
      ].forEach(([label, compact, full], index) => {
        expect(terms[index]).toHaveTextContent(String(label));
        expect(definitions[index]).toHaveTextContent(String(compact));
        expect(definitions[index]).toHaveAttribute(
          'title',
          formatFullNumber(Number(full)),
        );
      });
    });

    test('shows the average rating with one decimal and the ratings count', () => {
      render(<StatsOverview />);

      const terms = screen.getAllByRole('term');
      const definitions = screen.getAllByRole('definition');

      expect(terms[4]).toHaveTextContent('متوسط التقييم');
      expect(definitions[4]).toHaveTextContent('4.3');
      expect(definitions[4]).toHaveTextContent(
        `(${formatFullNumber(1234)} تقييم)`,
      );
    });
  });
});
