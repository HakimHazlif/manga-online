import { FaTrashAlt } from 'react-icons/fa';
import Backdrop from './containers/Backdrop';
import Popup from './containers/Popup';
import FlexContainer from './containers/FlexContainer';
import SolidButton from './buttons/SolidButton';
import { CancelButton } from './buttons/CancelButton';
import Spinner from './loading/Spinner';

const DeleteConfirmation = ({
  onClose,
  onDelete,
  isDeleting,
  itemName = 'هذا العنصر',
}: {
  onClose: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  itemName?: string;
}) => {
  return (
    <Backdrop onClose={onClose}>
      <Popup>
        <FlexContainer direction="flex-col" gap="gap-5">
          <div className="w-10 h-10 rounded-full bg-red-300 flex justify-center items-center">
            <FaTrashAlt size={20} className="text-red-500" />
          </div>

          <div className="text-center">
            <p className="text-color-1 text-lg">
              هل أنت متأكد من رغبتك في حذف {itemName}؟
            </p>
            <p className="text-color-4 mt-2">
              هذا الإجراء دائم ولا يمكن التراجع عنه
            </p>
          </div>

          <FlexContainer>
            <SolidButton
              paddings="py-2 md:px-8 sm:px-6 px-4"
              onClick={onDelete}
              className="sm:text-lg text-base"
            >
              {isDeleting ? <Spinner size={25} color="text-white" /> : 'حذف'}
            </SolidButton>
            <CancelButton onClose={onClose} />
          </FlexContainer>
        </FlexContainer>
      </Popup>
    </Backdrop>
  );
};

export default DeleteConfirmation;
