import { useAppSelector } from '@/hooks/globalState.hook';
import { ReactNode } from 'react';
import Spinner from '../loading/Spinner';
import { authStatus } from '@/store/slices/user.slice';

const SubmitionButton = ({ children }: { children: ReactNode }) => {
  const status = useAppSelector(authStatus);
  const isLoading = status === 'loading';

  return (
    <button
      className="bg-primary-500 hover:bg-primary-400 transition duration-200 text-white font-semibold sm:text-lg text-base py-2 w-full rounded-md flex items-center justify-center cursor-pointer"
      type="submit"
      disabled={isLoading}
    >
      {isLoading ? <Spinner size={24} color="text-white" /> : children}
    </button>
  );
};

export default SubmitionButton;
