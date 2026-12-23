import { render, screen } from '@testing-library/react';
import { LuFiles } from 'react-icons/lu';
import { formatFullNumber } from '@/lib/number.helpers';
import StatCard from './StatCard';

const renderCard = (total: number, recent: number) =>
  render(
    <ul>
      <StatCard label="الفصول" stat={{ total, recent }} Icon={LuFiles} />
    </ul>,
  );

describe('StatCard', () => {
  test('shows the label, a compact total and the full total on hover', () => {
    renderCard(48300, 1520);

    const card = screen.getByRole('listitem');
    expect(card).toHaveTextContent('الفصول');

    const total = screen.getByText('48.3K');
    expect(total.closest('p')).toHaveAttribute(
      'title',
      formatFullNumber(48300),
    );
  });

  test('shows the growth of the last 30 days', () => {
    renderCard(48300, 1520);

    expect(screen.getByText(`+${formatFullNumber(1520)}`)).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('خلال آخر 30 يوماً');
  });

  test.each([
    [980, '980'],
    [1000, '1K'],
    [2500000, '2.5M'],
    [3000000000, '3B'],
  ])('formats a total of %d as %s', (total, compact) => {
    renderCard(total, 0);

    expect(screen.getByText(compact)).toBeInTheDocument();
  });

  test('shows zero growth explicitly', () => {
    renderCard(10, 0);

    expect(screen.getByText('+0')).toBeInTheDocument();
  });
});
