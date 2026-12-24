import { Manga } from '@/features/manga/types/manga';
import { ChangeEvent, RefObject, useRef, useState } from 'react';
import { useClickOutside } from '../../../hooks/useClickOutside';
import { useSearchQuery } from '../../../hooks/useSearchQuery';
import { PaginationMetadata } from '@manga-online/contracts';
import toast from 'react-hot-toast';
import { Responser } from '@/lib/api/fetcher';

export function useMangaSearch(setIsSearchExpanded: () => void): {
  results: Manga[];
  isLoading: boolean;
  onSearchQueryChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onCloseDropdown: () => void;
  isDropdownOpen: boolean;
  searchbarRef: RefObject<HTMLDivElement | null>;
  searchQuery: string;
} {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  const searchbarRef = useRef<HTMLInputElement | null>(null);

  function onSearchQueryChange(e: ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
  }

  function onCloseDropdown() {
    setIsSearchExpanded();
    setIsDropdownOpen(false);
  }

  useClickOutside([searchbarRef], onCloseDropdown);

  const { results, isLoading } = useSearchQuery<{
    data: Manga[];
    pagination: PaginationMetadata;
  }>({
    queryFn: async () => {
      const fetcher = new Responser();
      return await fetcher.fetchMany<Manga>(
        `${process.env.SERVER_URL}/api/v4/manga?search=${searchQuery}`,
      );
    },
    enable: searchQuery.length > 1,
    onError: () => {
      toast.error('حدث خطأ في جلب نتائج البحث');
    },
    onSuccess: () => {
      setIsDropdownOpen(true);
    },
  });

  return {
    results: results?.data || [],
    isLoading,
    onSearchQueryChange,
    onCloseDropdown,
    isDropdownOpen,
    searchbarRef,
    searchQuery,
  };
}
