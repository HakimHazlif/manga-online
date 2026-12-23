import Image from 'next/image';

const ImageContainer = ({
  imgPath,
  alt,
  width = 'w-[8rem]',
  height = 'h-[8rem]',
}: {
  imgPath: string;
  alt: string;
  width?: string;
  height?: string;
}) => {
  return (
    <div className={`relative ${width} ${height}`}>
      <Image src={imgPath} alt={alt} fill className="object-contain" />
    </div>
  );
};

export default ImageContainer;
