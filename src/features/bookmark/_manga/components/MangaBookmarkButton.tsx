'use client';

import OutlineButton from '@/components/ui/buttons/OutlineButton';
import PopupButtons from '@/components/ui/buttons/PopupButtons';
import SolidButton from '@/components/ui/buttons/SolidButton';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import Selector from '@/components/ui/inputs/Selector';
import Spinner from '@/components/ui/loading/Spinner';
import { bookmarkStatusOptions } from '@/features/bookmark/utils/bookmarkStatus.options';
import { useAppSelector } from '@/hooks/globalState.hook';
import { useMangaBookmarkActions } from '@/features/bookmark/_manga/hooks/useMangaBookmarkActions';
import { usePopup } from '@/hooks/usePopup';
import { isLoggedIn } from '@/store/slices/user.slice';
import { BsBookmarkCheckFill } from 'react-icons/bs';
import { CiBookmarkPlus } from 'react-icons/ci';

const MangaBookmarkButton = ({ mangaId }: { mangaId: string }) => {
  const isLoggedUser = useAppSelector(isLoggedIn);

  const { isOpen, onClose, onToggle } = usePopup({ checkIsLoggedUser: true });

  const {
    isBooked,
    onRemove,
    onAdd,
    isLoading,
    isActionPending,
    bookmarkStatus,
    setBookmarkStatus,
  } = useMangaBookmarkActions(mangaId, onClose);

  return (
    <>
      {isBooked ? (
        <SolidButton
          paddings="xs:px-5 px-2"
          className="max-w-44 min-w-36 flex justify-center text-base md:text-lg h-11"
          background="bg-amber-500"
          onClick={onRemove}
        >
          <>
            {isLoading ? (
              <Spinner size={24} color="text-white" />
            ) : (
              <BsBookmarkCheckFill size={24} className="text-amber-100" />
            )}
            <span>محفوظ</span>
          </>
        </SolidButton>
      ) : (
        <OutlineButton
          paddings="xs:px-5 px-2"
          className="max-w-44 min-w-36 flex justify-center text-base md:text-lg h-11"
          onClick={onToggle}
        >
          <>
            {isLoading ? (
              <Spinner size={24} color="text-white" />
            ) : (
              <CiBookmarkPlus size={28} />
            )}
            <span>احفظ</span>
          </>
        </OutlineButton>
      )}

      {isOpen && isLoggedUser && (
        <Backdrop onClose={onClose}>
          <Popup>
            <div>
              <h2 className="text-2xl font-bold mb-8 text-center">
                احفظ في مكتبتي
              </h2>
              <Selector
                label="اختر الحالة"
                options={bookmarkStatusOptions}
                selectedValue={bookmarkStatus}
                setSelectedValue={setBookmarkStatus}
              />

              <PopupButtons
                onClick={onAdd}
                onClose={onClose}
                disabled={isActionPending}
              >
                {isActionPending ? (
                  <Spinner size={24} color="text-white" />
                ) : (
                  'إضافة إلى مكتبتي'
                )}
              </PopupButtons>
            </div>
          </Popup>
        </Backdrop>
      )}
    </>
  );
};

export default MangaBookmarkButton;
