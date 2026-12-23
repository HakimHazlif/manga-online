import { useReader } from '@/context/ReaderProvider.context';
import { PageTypes } from '@/features/chapter/types/chapter';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { getPageImageURL } from '../utils/getPageImageUrl';

const PageListItem = ({
  page,
  isCurrentPage,
}: {
  page: PageTypes;
  isCurrentPage: boolean;
}) => {
  const router = useRouter();
  const { slug, chapterSlug } = useParams();

  const pageItemRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (isCurrentPage) {
      pageItemRef.current?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
      });
    }
  }, [isCurrentPage]);

  return (
    <li
      className={`mb-1 h-4/5 ${isCurrentPage ? '' : 'cursor-pointer'}`}
      onClick={() => {
        if (!isCurrentPage) router.replace(`./${page.slug}`, { scroll: false });
      }}
      id={String(page.slug)}
      ref={pageItemRef}
    >
      <div
        className={`mb-0.5 relative h-13 w-9 ${isCurrentPage ? 'ring-2 ring-primary-300' : 'cursor-pointer'}`}
      >
        <Image
          src={getPageImageURL(
            slug as string,
            chapterSlug as string,
            page.image,
          )}
          alt={`page ${page.slug}`}
          fill
          className="object-fill h-full w-full"
        />
      </div>
      <span className="text-white font-semibold text-xs text-center block">
        [{page.slug}]
      </span>
    </li>
  );
};

export default PageListItem;
