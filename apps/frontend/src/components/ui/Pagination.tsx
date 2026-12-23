'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import PaginateButton from './buttons/PaginateButton';

const Pagination = ({
  totalPages,
  range = 4,
}: {
  totalPages: number;
  range?: number;
}) => {
  const searchParams = useSearchParams();
  const [rangeState, setRangeState] = useState(range);
  const currentPage = Number(searchParams.get('page')) || 1;

  function getPaginationNumbers(): (string | number)[] {
    const pages = [];
    const leftSide = Math.max(2, currentPage - rangeState);
    const rightSide = Math.min(totalPages - 1, currentPage + rangeState);

    pages.push(1);

    if (leftSide > 2) pages.push('...');

    for (let i = leftSide; i <= rightSide; i++) {
      pages.push(i);
    }

    if (rightSide < totalPages - 1) pages.push('...');

    if (totalPages > 1) pages.push(totalPages);

    return pages;
  }

  useEffect(() => {
    function updateRange() {
      if (window.innerWidth <= 310) {
        setRangeState(0);
      } else if (window.innerWidth <= 560) {
        setRangeState(1);
      } else if (window.innerWidth < 640) {
        setRangeState(2);
      } else {
        setRangeState(range);
      }
    }

    updateRange();
    window.addEventListener('resize', updateRange);

    return () => window.removeEventListener('resize', updateRange);
  }, [range]);

  return (
    <div className="flex gap-2" data-testid="pagination">
      <PaginateButton
        pageNumber={currentPage - 1}
        isCurrentPage={currentPage === 1}
      >
        السابق
      </PaginateButton>

      {getPaginationNumbers().map((page, index) =>
        page === '...' ? (
          <span
            key={index}
            className="xs:px-3 px-1 py-1"
            data-testid="rest-pagination"
          >
            ...
          </span>
        ) : (
          <PaginateButton
            key={index}
            pageNumber={Number(page)}
            isCurrentPage={page === currentPage}
            isNumricButton={true}
          >
            {page}
          </PaginateButton>
        ),
      )}

      <PaginateButton
        pageNumber={currentPage + 1}
        isCurrentPage={currentPage === totalPages}
      >
        التالي
      </PaginateButton>
    </div>
  );
};

export default Pagination;
