import { InitialState } from '@/store/slices/user.slice';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { createTestStore } from './testStore';

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: 0 },
      mutations: { retry: false },
    },
  });

/**
 * Redux + TanStack Query providers without the session bootstrap, so hooks
 * and components can be tested without the `getMe` request firing.
 */
export const createProvidersWrapper = (
  initialState: Partial<InitialState> = {},
) => {
  const store = createTestStore(initialState);
  const queryClient = createTestQueryClient();

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );

  return { Wrapper, store, queryClient };
};

/** A guest whose session check has already completed. */
export const guestState = (): Partial<InitialState> => ({
  isLoggedIn: false,
  sessionChecked: true,
  status: 'idle',
});

export const loggedInState = (username = 'admin'): Partial<InitialState> => ({
  isLoggedIn: true,
  sessionChecked: true,
  status: 'succeeded',
  user: {
    id: 'user-1',
    username,
    email: `${username}@example.com`,
    bio: null,
    avatar: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    lastLogin: '2026-01-01T00:00:00.000Z',
  },
});
