'use client';

import { useState } from 'react';
import SearchBar from './SearchBar';
import HeaderIconButton from '@/components/ui/buttons/HeaderIconButton';
import { IoMdSearch } from 'react-icons/io';

const SearchHeader = () => {
  const [isSearchExpanded, setIsSearchExpanded] = useState<boolean>(false);

  return (
    <div
      className={`${isSearchExpanded ? 'w-full flex justify-end md:px-0 px-4 md:pt-0 pt-4 pb-3 absolute left-0 md:-top-5 base:top-2 top-0 md:bg-transparent bg-background' : ''}`}
    >
      <div className="mb-1.5">
        {!isSearchExpanded && (
          <HeaderIconButton onClick={() => setIsSearchExpanded(true)}>
            <IoMdSearch size={26} />
          </HeaderIconButton>
        )}
      </div>
      {isSearchExpanded && (
        <SearchBar
          onSearchReduced={() => {
            setIsSearchExpanded(false);
          }}
        />
      )}
    </div>
  );
};

export default SearchHeader;
