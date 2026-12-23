import { useRouter, useSearchParams } from 'next/navigation';
import { ReactNode } from 'react';

const PaginateButton = ({
  children,
  pageNumber,
  isCurrentPage,
  isNumricButton = false,
}: {
  children: ReactNode;
  pageNumber: number;
  isCurrentPage: boolean;
  isNumricButton?: boolean;
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handlePageChange = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(pageNumber));
    router.push(`?${params.toString()}`);
  };

  return (
    <button
      onClick={handlePageChange}
      disabled={isCurrentPage}
      className={`sm:px-4 px-3 py-2 sm:text-base xs:text-sm text-xs duration-200 transition-colors bg-surface-2 rounded ${
        isCurrentPage
          ? `cursor-not-allowed ${isNumricButton ? 'disabled:bg-primary-400' : 'disabled:bg-surface-2/40'}`
          : 'hover:bg-primary-300 cursor-pointer'
      }`}
    >
      {children}
    </button>
  );
};

export default PaginateButton;
