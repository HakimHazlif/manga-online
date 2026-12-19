import { ReactNode } from 'react';
import Spinner from '../loading/Spinner';
import { CancelButton } from './CancelButton';
import SolidButton from './SolidButton';

type FormActionsProps = {
  /** The submit button's text while nothing is pending. */
  submitLabel: ReactNode;
  /** A request is running: the submit button is disabled and shows a spinner. */
  isPending: boolean;
  onClose: () => void;
};

/**
 * The submit and cancel buttons at the end of a form dialog.
 *
 * The label always stays in the layout (hidden while pending) and the spinner
 * is laid over it, so the submit button keeps its width in every state.
 */
const FormActions = ({ submitLabel, isPending, onClose }: FormActionsProps) => (
  <div className="flex flex-wrap gap-3">
    <SolidButton
      type="submit"
      disabled={isPending}
      aria-busy={isPending}
      paddings="py-2 px-6"
      className="relative min-w-28 justify-center font-semibold sm:text-lg"
    >
      <span className={isPending ? 'invisible' : undefined}>{submitLabel}</span>
      {isPending && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner size={22} color="text-white" />
          <span className="sr-only">جار الحفظ</span>
        </span>
      )}
    </SolidButton>
    <CancelButton onClose={onClose} />
  </div>
);

export default FormActions;
