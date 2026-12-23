import { CommentImage } from '@/features/comment/types/comment';
import { ClientImage } from '@/features/user/types/clientImage';
import Image from 'next/image';
import { IoClose } from 'react-icons/io5';

const CommentImagesGalury = ({
  images,
  handleRemoveImage,
}: {
  images: (ClientImage | CommentImage)[];
  handleRemoveImage: (id: string) => void;
}) => {
  return (
    <div className="flex flex-wrap md:gap-4 gap-2 overflow-y-auto max-h-36 px-5 py-2 scrollbar-custom-1">
      {images.map((img) => (
        <div
          key={img.id}
          className="relative group w-28 h-28 rounded border-2 border-gray-300"
        >
          <Image
            src={img.imageUrl as string}
            alt="Preview"
            className="object-cover"
            fill
          />
          <button
            onClick={() => handleRemoveImage(img.id)}
            type="button"
            className="absolute -top-2.5 -right-2.5 bg-red-500 text-white rounded-full flex justify-center items-center p-1 opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            <IoClose className="text-lg" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default CommentImagesGalury;
