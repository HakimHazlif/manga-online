import { act, render, screen } from '@testing-library/react';
import { dashboardNavs } from '@/constants/dashboardNavs';
import { DashboardProvider, useDashboard } from './dashboardProvider.context';

let setPagesFromTest: ReturnType<typeof useDashboard>['setAllowedPages'];

const Consumer = () => {
  const { allowedPages, setAllowedPages } = useDashboard();
  setPagesFromTest = setAllowedPages;

  return <p>{allowedPages.map(({ href }) => href).join(',') || 'none'}</p>;
};

describe('DashboardProvider', () => {
  test('starts with no allowed pages', () => {
    render(
      <DashboardProvider>
        <Consumer />
      </DashboardProvider>,
    );

    expect(screen.getByText('none')).toBeInTheDocument();
  });

  test('shares the allowed pages with its consumers', () => {
    render(
      <DashboardProvider>
        <Consumer />
      </DashboardProvider>,
    );

    act(() => setPagesFromTest(dashboardNavs.slice(0, 2)));

    expect(screen.getByText('/dashboard,/dashboard/manga')).toBeInTheDocument();
  });

  test('grants no pages outside a provider', () => {
    render(<Consumer />);

    expect(screen.getByText('none')).toBeInTheDocument();
  });
});
