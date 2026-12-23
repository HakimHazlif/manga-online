import { MangaStatus } from '@/features/manga/types/manga';
import Image from 'next/image';
import { getCoverUrlFormat } from '../utils/getCoverUrlFormat';

const MangaPoster = ({
  slug,
  name,
  status,
}: {
  slug: string;
  name: string;
  status?: MangaStatus;
}) => {
  let statusColor: string;

  switch (status?.label) {
    case 'مستمرة':
      statusColor = 'bg-[#1f72f8]';
      break;
    case 'مكتملة':
      statusColor = 'bg-[#f97727]';
      break;
    case 'متوقفة':
      statusColor = 'bg-[#f41ac1]';
      break;
    default:
      statusColor = 'bg-[#26b413]';
      break;
  }

  return (
    <div className="relative md:w-59 md:h-80 sm:w-[206.5px] sm:h-70 xs:w-[162.25px] xs:h-55 w-[125.375px] h-42.5 rounded-md overflow-hidden">
      <Image
        src={getCoverUrlFormat(slug)}
        alt={`${name} cover`}
        fill
        className="object-cover rounded-md"
      />
      {status && (
        <div className="absolute top-2 right-2">
          <span
            className={`${statusColor} px-1.5 py-0.5 text-white rounded-md text-xs`}
          >
            {status.label}
          </span>
        </div>
      )}
    </div>
  );
};

export default MangaPoster;
