import { render, screen, within } from '@testing-library/react';
import { formatFullNumber } from '@/lib/number.helpers';
import MonthlyBarChart from './MonthlyBarChart';

const points = [
  { key: '2026-10', label: '2026-10', value: 250 },
  { key: '2026-11', label: '2026-11', value: 1000 },
  { key: '2026-12', label: '2026-12', value: 0 },
];

const barOf = (name: string) =>
  screen.getByRole('button', { name }).firstElementChild;

describe('MonthlyBarChart', () => {
  test('shows the title and the total of the period', () => {
    render(<MonthlyBarChart title="فصول جديدة" points={points} />);

    const caption = screen.getByRole('figure');
    expect(caption).toHaveTextContent('فصول جديدة');
    expect(caption).toHaveTextContent(`+${formatFullNumber(1250)}`);
  });

  test('labels each bar with its month and value', () => {
    render(<MonthlyBarChart title="فصول جديدة" points={points} />);

    const bars = within(screen.getByRole('list')).getAllByRole('button');
    expect(bars.map((bar) => bar.getAttribute('aria-label'))).toEqual([
      `2026-10: ${formatFullNumber(250)}`,
      `2026-11: ${formatFullNumber(1000)}`,
      '2026-12: 0',
    ]);
  });

  test('scales bar heights relative to the highest month', () => {
    render(<MonthlyBarChart title="فصول جديدة" points={points} />);

    expect(barOf(`2026-11: ${formatFullNumber(1000)}`)).toHaveStyle({
      height: '100%',
    });
    expect(barOf(`2026-10: ${formatFullNumber(250)}`)).toHaveStyle({
      height: '25%',
    });
    expect(barOf('2026-12: 0')).toHaveStyle({ height: '0%' });
  });

  test('draws empty bars when every month is zero', () => {
    const zeros = points.map((point) => ({ ...point, value: 0 }));

    render(<MonthlyBarChart title="مستخدمون جدد" points={zeros} />);

    expect(screen.getByRole('figure')).toHaveTextContent('+0');
    within(screen.getByRole('list'))
      .getAllByRole('button')
      .forEach((bar) =>
        expect(bar.firstElementChild).toHaveStyle({ height: '0%' }),
      );
  });
});
