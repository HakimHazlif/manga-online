'use client';

import ReaderContextProvider from '@/context/ReaderProvider.context';
import { SessionProvider } from '@/context/sessionProvider.context';
import SocketProvider from '@/context/SocketProvider.context';
import { AppStore, makeStore } from '@/store/store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode, useRef } from 'react';
import { Provider } from 'react-redux';

// redux
let store: AppStore;

// react query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 10,
    },
  },
});

// if (typeof window !== 'undefined') {
//   (window as any).__REACT_QUERY_CLIENT__ = queryClient;
// }

// provider component for query client and redux store
function Providers({ children }: { children: ReactNode }) {
  // redux
  const storeRef = useRef<AppStore>(undefined);
  if (!storeRef.current) {
    if (!store) {
      store = makeStore();
    }
    storeRef.current = store;
  }

  return (
    <Provider store={storeRef.current}>
      <QueryClientProvider client={queryClient}>
        <SocketProvider>
          <SessionProvider>
            <ReaderContextProvider>{children}</ReaderContextProvider>
          </SessionProvider>
        </SocketProvider>
      </QueryClientProvider>
    </Provider>
  );
}

export default Providers;
