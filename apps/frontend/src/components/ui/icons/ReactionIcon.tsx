import { ReactionType } from '@/features/comment/types/comment';

const ReactionIcon = ({
  currentIcon,
  size = 24,
}: {
  currentIcon: ReactionType;
  size?: number;
}) => {
  return (
    <div className="relative">
      <currentIcon.Icon
        size={size}
        style={{
          color: currentIcon.iconColor,
        }}
        className="relative z-10"
      />
      {currentIcon.name !== 'like' && currentIcon.name !== 'love' && (
        <div
          className="absolute rounded-full bg-black z-0 top-1/2 left-1/2 -translate-1/2"
          style={{
            width: size >= 2 ? size - 2 : 2,
            height: size >= 2 ? size - 2 : 2,
          }}
        ></div>
      )}
    </div>
  );
};

export default ReactionIcon;
