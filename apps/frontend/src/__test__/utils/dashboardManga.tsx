import { Category } from '@/features/category/types/category';
import { ManagedChapter } from '@/features/chapter/types/chapterManagement';
import { Manga } from '@/features/manga/types/manga';
import { InitialState } from '@/store/slices/user.slice';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { createTestStore } from './testStore';

const DATE = new Date('2026-01-10');

/** A manga as `GET /manga/mine` returns it. Override only what a test needs. */
export const makeManga = (overrides: Partial<Manga> = {}): Manga => ({
  id: 'manga-1',
  name: 'One Piece',
  slug: 'one-piece',
  statusId: 'status-1',
  author: 'Oda',
  otherNames: null,
  releaseDate: '1997',
  summary: 'A pirate adventure with a long summary',
  cover: 1,
  hot: 0,
  caution: 0,
  views: 1500,
  bulkStatus: null,
  artist: null,
  typeId: 'type-1',
  userId: 'user-1',
  createdAt: DATE,
  updatedAt: DATE,
  categories: [],
  ...overrides,
});

export const makeCategory = (
  id: string,
  name: string,
  slug = id,
): Category => ({
  id,
  name,
  slug,
  createdAt: DATE,
  updatedAt: DATE,
});

/** The body `fetchMany` expects: `{ data, metadata }`. */
export const pageOf = (data: Manga[], pages = 1) => ({
  data,
  pagination: { page: 1, pages, limit: 10, total: data.length },
});

/** A `fetch` response in the shape `Responser` reads. */
export const jsonResponse = (
  body: unknown,
  { ok = true, status = 200 }: { ok?: boolean; status?: number } = {},
) => ({ ok, status, json: async () => body });

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });

/** Wrapper for `renderHook`: a fresh query client and a test store. */
export const createHookWrapper = (initialState?: Partial<InitialState>) => {
  const queryClient = createQueryClient();
  const store = createTestStore(initialState);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );

  return { wrapper, queryClient, store };
};

/** A logged-in user state for the store. */
export const loggedInState = (id = 'user-1'): Partial<InitialState> => ({
  isLoggedIn: true,
  status: 'succeeded',
  user: {
    id,
    username: 'tester',
    email: 'tester@example.com',
    avatar: null,
    bio: null,
    createdAt: '',
    updatedAt: '',
    lastLogin: '',
  },
});

/** A chapter as the dashboard lists return it. Override only what a test needs. */
export const makeManagedChapter = (
  overrides: Partial<ManagedChapter> = {},
): ManagedChapter => ({
  id: 'chapter-1',
  slug: 'chapter-1',
  name: 'The start',
  number: '1',
  volume: null,
  views: 120,
  mangaId: 'manga-1',
  userId: 'user-1',
  createdAt: DATE,
  updatedAt: DATE,
  manga: { id: 'manga-1', slug: 'one-piece', name: 'One Piece' },
  ...overrides,
});

/** The body of a chapter list: `{ data, pagination }`. */
export const chapterPageOf = (data: ManagedChapter[], pages = 1) => ({
  data,
  pagination: { page: 1, pages, limit: 10, total: data.length },
});
