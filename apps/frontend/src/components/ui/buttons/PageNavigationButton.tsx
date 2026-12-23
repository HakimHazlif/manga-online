import { ReactNode } from 'react';

const PageNavigationButton = ({
  handleNavigation,
  isInvisible,
  children,
  title,
  marginX = '',
}: {
  handleNavigation: () => void;
  isInvisible: boolean;
  children: ReactNode;
  title: string;
  marginX?: string;
}) => {
  return (
    <button
      onClick={handleNavigation}
      className={`relative z-10 duration-300 transition-colors text-gray-400 hover:text-white mb-6 cursor-pointer ${isInvisible ? ' invisible' : ''} ${marginX}`}
      disabled={isInvisible}
      title={title}
    >
      {children}
    </button>
  );
};

export default PageNavigationButton;
