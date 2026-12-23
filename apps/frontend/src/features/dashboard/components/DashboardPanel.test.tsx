import { fireEvent, render, screen } from '@testing-library/react';
import { LuTrophy } from 'react-icons/lu';
import DashboardPanel from './dashboardPanel';

type PanelState = { isLoading: boolean; isError: boolean; isEmpty: boolean };

const renderPanel = (state: Partial<PanelState> = {}, onRetry = jest.fn()) =>
  render(
    <DashboardPanel
      title="لوحة"
      description="وصف اللوحة"
      Icon={LuTrophy}
      isLoading={false}
      isError={false}
      isEmpty={false}
      onRetry={onRetry}
      action={<button type="button">إجراء</button>}
      {...state}
    >
      <p>محتوى اللوحة</p>
    </DashboardPanel>,
  );

describe('DashboardPanel', () => {
  test('renders the title, description, action and content', () => {
    renderPanel();

    expect(
      screen.getByRole('heading', { level: 2, name: 'لوحة' }),
    ).toBeInTheDocument();
    expect(screen.getByText('وصف اللوحة')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'إجراء' })).toBeInTheDocument();
    expect(screen.getByText('محتوى اللوحة')).toBeInTheDocument();
  });

  test('shows a loading status instead of the content', () => {
    renderPanel({ isLoading: true, isError: true, isEmpty: true });

    expect(
      screen.getByRole('status', { name: 'جار التحميل' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText('محتوى اللوحة')).not.toBeInTheDocument();
  });

  test('shows a retryable error instead of the content', () => {
    const onRetry = jest.fn();
    renderPanel({ isError: true, isEmpty: true }, onRetry);

    expect(screen.getByRole('alert')).toHaveTextContent('تعذر تحميل البيانات');
    expect(screen.queryByText('محتوى اللوحة')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('shows an empty message instead of the content', () => {
    renderPanel({ isEmpty: true });

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText('محتوى اللوحة')).not.toBeInTheDocument();
  });
});
