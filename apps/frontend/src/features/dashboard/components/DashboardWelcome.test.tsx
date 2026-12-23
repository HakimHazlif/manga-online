import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {
  createProvidersWrapper,
  loggedInState,
} from '@/__test__/utils/createProvidersWrapper';
import { formatToday } from '@/lib/date.helpers';
import { InitialState } from '@/store/slices/user.slice';
import { DASHBOARD_QUERY_KEY } from '../utils/queryKeys';
import DashboardWelcome from './DashboardWelcome';

const renderWelcome = (
  initialState: Partial<InitialState> = loggedInState(),
) => {
  const { Wrapper, queryClient } = createProvidersWrapper(initialState);
  render(<DashboardWelcome />, { wrapper: Wrapper });
  return { queryClient };
};

/** Starts a request under `queryKey` that never settles, so it stays fetching. */
const startPendingFetch = (
  queryClient: ReturnType<typeof renderWelcome>['queryClient'],
  queryKey: string[],
) =>
  act(() => {
    void queryClient.fetchQuery({
      queryKey,
      queryFn: () => new Promise<never>(() => {}),
    });
  });

const refreshButton = () =>
  screen.getByRole('button', { name: 'تحديث البيانات' });

describe('DashboardWelcome', () => {
  test('greets the signed-in user by name', () => {
    renderWelcome(loggedInState('Hakim'));

    expect(
      screen.getByRole('heading', { level: 1, name: 'مرحباً بك، Hakim' }),
    ).toBeInTheDocument();
  });

  test('greets without a name when the username is unknown', () => {
    renderWelcome({ isLoggedIn: false });

    expect(
      screen.getByRole('heading', { level: 1, name: 'مرحباً بك' }),
    ).toBeInTheDocument();
  });

  test("shows today's date", () => {
    renderWelcome();

    expect(screen.getByText(formatToday())).toBeInTheDocument();
  });

  test('refreshes every dashboard query on demand', () => {
    const { queryClient } = renderWelcome();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');

    fireEvent.click(refreshButton());

    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [DASHBOARD_QUERY_KEY],
    });
  });

  test('disables the refresh while dashboard data is fetching', async () => {
    const { queryClient } = renderWelcome();
    expect(refreshButton()).toBeEnabled();

    await startPendingFetch(queryClient, [DASHBOARD_QUERY_KEY, 'stats']);

    await waitFor(() => expect(refreshButton()).toBeDisabled());
  });

  test('ignores requests that are not part of the dashboard', async () => {
    const { queryClient } = renderWelcome();

    await startPendingFetch(queryClient, ['permissions', 'user-1']);
    await waitFor(() => expect(queryClient.isFetching()).toBe(1));
    // let the batched fetching notification reach the component
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));

    expect(refreshButton()).toBeEnabled();
  });
});
