import {
  ManagedChapter,
  ManagedPage,
} from '@/features/chapter/types/chapterManagement';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

/** A chapter row as returned by `GET /chapters/mine`. */
export const makeManagedChapter = (
  overrides: Partial<ManagedChapter> = {},
): ManagedChapter => ({
  id: 'chapter-1',
  slug: 'chapter-12',
  name: 'المواجهة',
  number: '12',
  volume: 2,
  views: 1500,
  mangaId: 'manga-1',
  userId: 'user-1',
  createdAt: new Date('2025-02-25'),
  updatedAt: new Date('2025-02-25'),
  manga: { id: 'manga-1', slug: 'one-piece', name: 'ون بيس' },
  ...overrides,
});

export const makeManagedPage = (
  id: string,
  overrides: Partial<ManagedPage> = {},
): ManagedPage => ({
  id,
  image: `${id}.webp`,
  slug: 1,
  external: false,
  ...overrides,
});

export const makeImageFile = (
  name = 'page.png',
  { type = 'image/png', size = 1024 }: { type?: string; size?: number } = {},
) => {
  const file = new File(['x'], name, { type });
  // Avoids allocating real megabytes just to test the size limit.
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

/** A paginated `GET /chapters/mine` response. */
export const makePage = <T,>(data: T[], pages = 1) => ({
  data,
  pagination: { pages },
});

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: 0 },
      mutations: { retry: false },
    },
  });

export const createQueryWrapper = (client = createTestQueryClient()) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, Wrapper };
};
