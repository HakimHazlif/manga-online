import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import { CancelButton } from '@/components/ui/buttons/CancelButton';
import SolidButton from '@/components/ui/buttons/SolidButton';
import Spinner from '@/components/ui/loading/Spinner';
import { useId, useState } from 'react';
import { FaTrashAlt } from 'react-icons/fa';
import { ManagedUser } from '../types/userManagement';

type UserDeleteDialogProps = {
  user: ManagedUser;
  isDeleting: boolean;
  onClose: () => void;
  onDelete: () => void;
};

// Deleting a user is permanent, so the username must be typed to confirm.
const UserDeleteDialog = ({
  user,
  isDeleting,
  onClose,
  onDelete,
}: UserDeleteDialogProps) => {
  const titleId = useId();
  const inputId = useId();
  const [typed, setTyped] = useState('');
  const confirmed = typed === user.username;

  return (
    <Backdrop onClose={onClose}>
      <Popup>
        <form
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onSubmit={(e) => {
            e.preventDefault();
            // a request already in flight is never doubled
            if (confirmed && !isDeleting) onDelete();
          }}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          className="flex flex-col items-center gap-5"
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-red-300">
            <FaTrashAlt size={20} className="text-red-500" aria-hidden="true" />
          </div>

          <div className="text-center">
            <h2 id={titleId} className="text-lg">
              حذف المستخدم <bdi className="font-bold">{user.username}</bdi>{' '}
              نهائياً؟
            </h2>
            <p className="mt-2 text-color-4">
              يُحذف الحساب من قاعدة البيانات ولا يمكن التراجع عن ذلك. إذا كان
              للمستخدم محتوى (مانجا، فصول، تعليقات...) فسيرفض الخادم الحذف؛
              استعمل الحظر بدلاً منه.
            </p>
          </div>

          <div className="flex w-full flex-col gap-1">
            <label htmlFor={inputId} className="text-sm text-color-3">
              اكتب اسم المستخدم للتأكيد
            </label>
            <input
              id={inputId}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              // focus enters the dialog, so Escape works from the first key
              autoFocus
              dir="ltr"
              className="rounded-lg border border-color-6/40 bg-surface-2 px-3 py-2 text-color-1 focus-visible:outline-2 focus-visible:outline-primary-400"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <SolidButton
              type="submit"
              disabled={!confirmed || isDeleting}
              background="bg-red-600 hover:bg-red-500"
              paddings="py-2 md:px-8 sm:px-6 px-4"
              className="text-base disabled:cursor-not-allowed disabled:opacity-50 sm:text-lg"
            >
              {isDeleting ? <Spinner size={25} color="text-white" /> : 'حذف'}
            </SolidButton>
            <CancelButton onClose={onClose} />
          </div>
        </form>
      </Popup>
    </Backdrop>
  );
};

export default UserDeleteDialog;
