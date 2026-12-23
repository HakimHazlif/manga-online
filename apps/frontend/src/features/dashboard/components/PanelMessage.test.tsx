import { fireEvent, render, screen } from '@testing-library/react';
import PanelMessage from './PanelMessage';

describe('PanelMessage', () => {
  test('shows an informative message without a retry action', () => {
    render(<PanelMessage message="لا توجد بيانات بعد" />);

    expect(screen.getByText('لا توجد بيانات بعد')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('announces an error with a retry action', () => {
    const onRetry = jest.fn();
    render(<PanelMessage message="تعذر تحميل البيانات" onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('تعذر تحميل البيانات');

    fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
