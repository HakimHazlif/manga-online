import { FiUser } from 'react-icons/fi';

const GuestAvatar = ({ size = 21 }: { size?: number }) => {
  return (
    <div className="flex justify-center items-center rounded-full text-color-3">
      <FiUser size={size} />
    </div>
  );
};

export default GuestAvatar;
