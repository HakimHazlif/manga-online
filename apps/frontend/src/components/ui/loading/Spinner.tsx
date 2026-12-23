import { ImSpinner2 } from 'react-icons/im';

const Spinner = ({
  size = 80,
  color = 'dark:text-primary-300 text-primary-500',
}: {
  size?: number;
  color?: string;
}) => {
  return (
    <div className="flex items-center justify-center">
      <ImSpinner2
        size={size}
        className={`an-spin ${color}`}
        role="status"
        aria-label="loading"
      />
    </div>
  );
};

export default Spinner;
