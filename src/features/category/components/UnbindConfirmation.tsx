'use client';

import { CancelButton } from '@/components/ui/buttons/CancelButton';
import SolidButton from '@/components/ui/buttons/SolidButton';
import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import Spinner from '@/components/ui/loading/Spinner';
import { useCountdown } from '@/hooks/useCountDown';
import { useId } from 'react';
import { LuUnlink } from 'react-icons/lu';

/** How long the confirm button stays disabled: the action cannot be undone. */
export const UNBIND_COUNTDOWN_SECONDS = 7;

type UnbindConfirmationProps = {
  /** What is unbound, e.g. `"One Piece"` or `3 مانجا`. */
  itemName: string;
  categoryName: string;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * Asks before manga are unbound from a category. The confirm button is
 * disabled for a few seconds and shows the seconds left. The dialog is
 * mounted only while it is open, so every opening starts a new countdown.
 */
const UnbindConfirmation = ({
  itemName,
  categoryName,
  isPending,
  onConfirm,
  onClose,
}: UnbindConfirmationProps) => {
  const titleId = useId();
  const descriptionId = useId();
  const remaining = useCountdown(UNBIND_COUNTDOWN_SECONDS);
  const isWaiting = remaining > 0;

  return (
    <Backdrop onClose={onClose}>
      <Popup>
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose();
          }}
          className="flex flex-col items-center gap-5"
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-red-300">
            <LuUnlink size={20} className="text-red-500" aria-hidden="true" />
          </div>

          <div className="text-center">
            <p id={titleId} className="text-lg text-color-1">
              هل أنت متأكد من فك ارتباط {itemName} بالتصنيف &quot;
              <bdi>{categoryName}</bdi>&quot;؟
            </p>
            <p id={descriptionId} className="mt-2 text-color-4">
              هذا الإجراء دائم ولا يمكن التراجع عنه. لن تُحذف المانجا نفسها.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <SolidButton
              type="button"
              onClick={onConfirm}
              disabled={isWaiting || isPending}
              aria-busy={isPending}
              paddings="py-2 md:px-8 sm:px-6 px-4"
              className="relative min-w-32 justify-center text-base font-semibold disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
            >
              <span className={isPending ? 'invisible' : undefined}>
                {isWaiting ? (
                  <>
                    <span className="sr-only">تأكيد، متاح بعد </span>
                    <bdi aria-hidden="true">{remaining}</bdi>
                    <span className="sr-only"> ثوان</span>
                  </>
                ) : (
                  'تأكيد'
                )}
              </span>
              {isPending && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <Spinner size={22} color="text-white" />
                  <span className="sr-only">جار فك الارتباط</span>
                </span>
              )}
            </SolidButton>
            <CancelButton onClose={onClose} />
          </div>
        </div>
      </Popup>
    </Backdrop>
  );
};

export default UnbindConfirmation;
