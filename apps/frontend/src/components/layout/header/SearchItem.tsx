import Link from 'next/link';
import EmptyCover from '../../ui/empty/EmptyCover';
import Image from 'next/image';
import { getCoverUrlFormat } from '@/features/manga/utils/getCoverUrlFormat';

const SearchItem = ({
  title,
  slug,
  closeDropDown,
}: {
  title: string;
  slug: string;
  closeDropDown: () => void;
}) => {
  return (
    <li>
      <Link
        href={`/manga/${slug}/sub/chapters#chapter-info`}
        onClick={closeDropDown}
        className="flex justify-between px-6 max-sm:px-3 items-center w-full cursor-pointer py-3 text-color-1 hover:bg-surface-hover"
      >
        <div className="flex gap-5 items-center w-[85%]">
          {slug ? (
            <Image
              src={getCoverUrlFormat(slug)}
              alt={`${slug} cover`}
              width={60}
              height={26}
              className="rounded-md"
            />
          ) : (
            <EmptyCover size={15} style="h-[50px] rounded-md" />
          )}

          <h4 className="font-semibold whitespace-nowrap text-ellipsis overflow-hidden max-sm:text-sm">
            {title}
          </h4>
        </div>
      </Link>
    </li>
  );
};

export default SearchItem;
