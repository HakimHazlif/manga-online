import Backdrop from '@/components/ui/containers/Backdrop';
import Popup from '@/components/ui/containers/Popup';
import { CancelButton } from '@/components/ui/buttons/CancelButton';
import SolidButton from '@/components/ui/buttons/SolidButton';
import Spinner from '@/components/ui/loading/Spinner';
import { useId, useState } from 'react';
import {
  UserStatus,
  USER_STATUS_HINTS,
  USER_STATUS_LABELS,
} from '../enums/user.enum';
import { ManagedUser } from '../types/userManagement';

type UserStatusDialogProps = {
  user: ManagedUser;
  isSaving: boolean;
  onClose: () => void;
  onSave: (status: UserStatus) => void;
};

const UserStatusDialog = ({
  user,
  isSaving,
  onClose,
  onSave,
}: UserStatusDialogProps) => {
  const titleId = useId();
  const [status, setStatus] = useState(user.status);
  const unchanged = status === user.status;

  return (
    <Backdrop onClose={onClose}>
      <Popup>
        <form
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onSubmit={(e) => {
            e.preventDefault();
            // a request already in flight is never doubled
            if (!unchanged && !isSaving) onSave(status);
          }}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          className="flex flex-col gap-5"
        >
          <h2 id={titleId} className="text-lg font-bold">
            تغيير حالة <bdi>{user.username}</bdi>
          </h2>

          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">الحالة الجديدة</legend>
            {Object.values(UserStatus).map((value) => (
              <label
                key={value}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-color-6/30 p-3 has-checked:border-primary-500 has-checked:bg-primary-500/10"
              >
                <input
                  type="radio"
                  name="status"
                  value={value}
                  checked={status === value}
                  // focus enters the dialog, so Escape works from the first key
                  autoFocus={value === user.status}
                  onChange={() => setStatus(value)}
                  className="mt-1 accent-primary-500"
                />
                <span>
                  <span className="block font-semibold">
                    {USER_STATUS_LABELS[value]}
                  </span>
                  <span className="block text-sm text-color-4">
                    {USER_STATUS_HINTS[value]}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="flex flex-wrap justify-center gap-3">
            <SolidButton
              type="submit"
              disabled={unchanged || isSaving}
              paddings="py-2 md:px-8 sm:px-6 px-4"
              className="text-base disabled:cursor-not-allowed disabled:opacity-50 sm:text-lg"
            >
              {isSaving ? <Spinner size={25} color="text-white" /> : 'حفظ'}
            </SolidButton>
            <CancelButton onClose={onClose} />
          </div>
        </form>
      </Popup>
    </Backdrop>
  );
};

export default UserStatusDialog;
