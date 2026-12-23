import { CommentImage } from '@/features/comment/types/comment';
import Image from 'next/image';
import { useState } from 'react';
import { IoIosArrowBack, IoIosArrowForward, IoMdClose } from 'react-icons/io';

const ImageViewer = ({
  images,
  initialIndex,
  onClose,
}: {
  images: CommentImage[];
  initialIndex: number;
  onClose: () => void;
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const currentImage = images[currentIndex];

  return (
    <div className="fixed inset-0 bg-black/90 z-[1000] flex items-center justify-center">
      <button
        onClick={onClose}
        className="absolute z-30 top-4 right-4 text-white hover:text-primary-300 p-2 cursor-pointer"
      >
        <IoMdClose size={30} />
      </button>

      <button
        onClick={handlePrevious}
        className="absolute z-30 left-4 text-white hover:text-primary-300 p-2 cursor-pointer"
      >
        <IoIosArrowBack size={40} />
      </button>

      <div className="relative w-[80vw] h-[80vh] flex justify-center items-center">
        <Image
          src={currentImage.imageUrl}
          alt={`Image ${currentIndex + 1}`}
          style={{
            maxWidth: '100%',
            maxHeight: '90vh',
            objectFit: 'contain',
          }}
          fill
        />
        <div className="absolute bottom-[-30px] text-white text-base">
          {images.length} / {currentIndex + 1}
        </div>
      </div>

      <button
        onClick={handleNext}
        className="absolute z-30 right-4 text-white hover:text-primary-300 p-2 cursor-pointer"
      >
        <IoIosArrowForward size={40} />
      </button>
    </div>
  );
};

export default ImageViewer;
