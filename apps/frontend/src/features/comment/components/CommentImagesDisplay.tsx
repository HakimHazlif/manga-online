import ImageViewer from '@/components/ui/images/ImageViewer';
import { CommentImage } from '@/features/comment/types/comment';
import Image from 'next/image';
import { useState } from 'react';

const CommentImagesDisplay = ({ images }: { images: CommentImage[] }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(
    null,
  );

  const handleImageClick = (index: number | null) => {
    setSelectedImageIndex(index);
  };

  return (
    <div className="flex flex-wrap md:gap-4 gap-2 mt-4 mb-2">
      {images.slice(0, 3).map((img, index) => {
        return (
          <button
            key={img.id}
            className="relative group w-32 h-32 rounded border-2 border-gray-300 cursor-pointer"
            onClick={() => handleImageClick(index)}
          >
            <Image
              src={`${img.imageUrl}`}
              alt={`Comment image: ${img.commentId}`}
              fill
              className="object-cover"
              unoptimized
            />
          </button>
        );
      })}

      {images.length > 3 && (
        <button
          className="relative group w-32 h-32 rounded border-2 border-gray-300  cursor-pointer group"
          onClick={() => handleImageClick(3)}
        >
          <Image
            src={`${images[3].imageUrl}`}
            alt={`Comment image: ${images[3].commentId}`}
            fill
            className="object-cover"
          />

          <div className="absolute w-full h-full inset-0 bg-black/40 group-hover:bg-black/10 duration-200 transition-colors"></div>

          <div className="top-1/2 left-1/2 -translate-1/2 absolute text-5xl text-white group-hover:text-[52px]  duration-200 transition-all">
            {images.length - 3}+
          </div>
        </button>
      )}

      {selectedImageIndex !== null && (
        <ImageViewer
          images={images}
          initialIndex={selectedImageIndex}
          onClose={() => setSelectedImageIndex(null)}
        />
      )}
    </div>
  );
};

export default CommentImagesDisplay;
