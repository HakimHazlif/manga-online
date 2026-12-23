import { forwardRef, HTMLAttributes, ReactNode } from 'react';

interface HeaderIconButtonProps extends HTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
}

const HeaderIconButton = forwardRef<HTMLButtonElement, HeaderIconButtonProps>(
  ({ children, className = '', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`h-9 w-9 flex justify-center items-center dark:hover:bg-surface-1/50 hover:bg-surface-1 rounded-full duration-300 transition-colors cursor-pointer hover:text-primary-500 text-color-3 ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  },
);

HeaderIconButton.displayName = 'HeaderIconButton';

export default HeaderIconButton;
