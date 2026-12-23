import { getCoverUrlFormat } from '@/features/manga/utils/getCoverUrlFormat';
import Image from 'next/image';

const HeaderCover = ({
  backdrop,
  alt,
  height = 'h-[600px]',
}: {
  backdrop: string;
  alt: string;
  height?: string;
}) => {
  return (
    <div className="absolute inset-0 w-full -z-10">
      <div className={`relative ${height} w-full masking`}>
        <Image
          src={getCoverUrlFormat(backdrop)}
          alt={alt}
          fill
          className="object-cover object-center"
          data-testid="manga-cover"
        />
      </div>
      <div
        className={`bg-background opacity-50 masking h-150 w-full absolute inset-0 z-10`}
      ></div>
    </div>
  );
};

export default HeaderCover;
