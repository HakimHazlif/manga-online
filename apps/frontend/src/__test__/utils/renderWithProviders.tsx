import { InitialState } from '@/store/slices/user.slice';
import { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createTestStore } from './testStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from '@/context/sessionProvider.context';

export const renderWithProviders = (
  component: ReactNode,
  { initialState }: { initialState?: Partial<InitialState> } = {},
) => {
  const store = createTestStore(initialState);

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return {
    ...render(
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>{component}</SessionProvider>
        </QueryClientProvider>
      </Provider>,
    ),
    store,
  };
};
