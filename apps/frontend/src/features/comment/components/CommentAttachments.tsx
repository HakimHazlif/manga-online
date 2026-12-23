import FlexContainer from '@/components/ui/containers/FlexContainer';
import Spinner from '@/components/ui/loading/Spinner';
import { ChangeEvent, useRef } from 'react';
import { IconType } from 'react-icons';
import { IoIosImages } from 'react-icons/io';

type Attachs = {
  id: string;
  icon: IconType;
  title: string;
  onClick?: () => void;
};

const CommentAttachments = ({
  handleImageUpload,
  isLoading = false,
}: {
  handleImageUpload: (e: ChangeEvent<HTMLInputElement>) => void;
  isLoading?: boolean;
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const attaches: Attachs[] = [
    {
      id: 'image',
      icon: IoIosImages,
      title: 'إضافة صورة',
      onClick: () => fileInputRef.current?.click(),
    },
  ];

  return (
    <FlexContainer jusifyContent="" gap="gap-2">
      {attaches.map((attach) => (
        <div key={attach.id}>
          <button
            onClick={attach.onClick}
            className={`rounded-full hover:bg-surface-hover cursor-pointer mt-1.5`}
            title={attach.title}
            type="button"
            disabled={isLoading}
          >
            {isLoading ? (
              <Spinner size={22} />
            ) : (
              <attach.icon size={22} className="text-color-3" />
            )}
          </button>

          {attach.id === 'image' && (
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
          )}
        </div>
      ))}
    </FlexContainer>
  );
};

export default CommentAttachments;
