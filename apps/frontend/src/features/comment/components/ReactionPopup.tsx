import ReactionIcon from '@/components/ui/icons/ReactionIcon';
import { reactions } from '@/constants/elements';
import { Reactions } from '@/features/comment/types/comment';
import { Dispatch, SetStateAction, useState } from 'react';

const ReactionPopup = ({
  handleUpdatingOrAddingReaction,
  setOpenReaction,
}: {
  handleUpdatingOrAddingReaction: (react: Reactions) => void;
  setOpenReaction: Dispatch<SetStateAction<boolean>>;
}) => {
  const [tooltip, setTooltip] = useState<Reactions | null>(null);

  return (
    <div
      className="absolute bottom-7.5 -right-2 -z-[100]"
      onMouseEnter={() => {
        setOpenReaction(true);
      }}
      onMouseLeave={() => {
        setOpenReaction(false);
      }}
    >
      <div className="bg-surface-2 rounded-full px-2 py-1 flex relative bottom-3">
        {reactions.map((react) => {
          const { name, arabicName } = react;
          return (
            <div className="relative" key={name}>
              <button
                className="cursor-pointer p-2 transition-all hover:scale-125 transform duration-200"
                onMouseEnter={() => setTooltip(name)}
                onMouseLeave={() => setTooltip(null)}
                onClick={() => {
                  handleUpdatingOrAddingReaction(name);
                  setTooltip(null);
                }}
              >
                <ReactionIcon currentIcon={react} />
              </button>

              {tooltip && tooltip === name && (
                <div className="dark:bg-gray-950 bg-gray-600 text-white text-sm py-0.5 px-2 rounded-full absolute bottom-full left-1/2 -translate-x-1/2">
                  {arabicName}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReactionPopup;
