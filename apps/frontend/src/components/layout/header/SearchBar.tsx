'use client';

import { useEffect, useRef } from 'react';
import { IoMdSearch } from 'react-icons/io';
import { IoClose } from 'react-icons/io5';
import SearchItem from './SearchItem';
import Spinner from '@/components/ui/loading/Spinner';
import { useMangaSearch } from '@/features/manga/hooks/useMangaSearch';

const SearchBar = ({ onSearchReduced }: { onSearchReduced: () => void }) => {
  const {
    searchbarRef,
    searchQuery,
    onSearchQueryChange,
    onCloseDropdown,
    isDropdownOpen,
    isLoading,
    results,
  } = useMangaSearch(onSearchReduced);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div
      id="search"
      className={`relative flex items-center bg-surface-2 text-color-3 rounded-md py-1 w-full ring-2 ring-primary-500 mt-0.5`}
      ref={searchbarRef}
    >
      <IoMdSearch className="mx-2 xs:max-w-6" size={22} />

      <label htmlFor="search-input" className="hidden">
        Search
      </label>
      <input
        type="text"
        id="search-input"
        name="search"
        placeholder="ابحث عن المانجا المفضلة لديك..."
        className="border-none p-1 flex-1 outline-none dark:placeholder-color-4 placeholder-color-6 text-color-1 text-sm"
        value={searchQuery}
        onChange={onSearchQueryChange}
        ref={inputRef}
      />

      <button className="group" onClick={onSearchReduced}>
        <IoClose
          className=" group-hover:text-primary-500 mx-2 xs:max-w-6 duration-300 transition-colors cursor-pointer"
          size={22}
        />
      </button>

      {isDropdownOpen && (
        <ul className="absolute w-full h-[300px] mt-1 top-full left-0 bg-surface-2 rounded-lg flex flex-col z-20 overflow-y-scroll overflow-x-hidden scrollbar-hide direction-ltr">
          {!isLoading ? (
            results?.map((result) => (
              <SearchItem
                key={result?.id}
                title={result?.name}
                slug={result?.slug}
                closeDropDown={onCloseDropdown}
              />
            ))
          ) : (
            <Spinner />
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;
