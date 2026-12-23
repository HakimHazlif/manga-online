import { FaRegBell } from 'react-icons/fa';
import HeaderIconButton from './HeaderIconButton';

const NotificationButton = () => {
  return (
    <HeaderIconButton>
      <div className="relative">
        <FaRegBell size={20} />
        {/* <div className="absolute h-2 w-2 rounded-full bg-red-500 top-0.5 right-0"></div> */}
      </div>
    </HeaderIconButton>
  );
};

export default NotificationButton;
